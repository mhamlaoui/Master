use serde::Deserialize;
mod real;
mod sandbox;
use serde_json::{Value, json};
use std::{
    io::{self, Read, Write},
    process::{Command, Stdio},
    sync::mpsc,
    thread,
    time::{Duration, Instant},
};

const MAX_FRAME: usize = 360_000;
const MODEL: &str = "simulated-colors-1";

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Config {
    origin: String,
    python: String,
    worker: String,
    #[serde(default)]
    mode: Option<String>,
    #[serde(default)]
    runtime: Option<String>,
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Request {
    version: u8,
    id: String,
    generation: u64,
    epoch: u64,
    model_version: String,
    policy_version: String,
    op: String,
    #[serde(default)]
    image: Option<String>,
    #[serde(default)]
    url: Option<String>,
}

fn read_frame(r: &mut impl Read) -> io::Result<Vec<u8>> {
    let mut header = [0; 4];
    r.read_exact(&mut header)?;
    let len = u32::from_ne_bytes(header) as usize;
    if len == 0 || len > MAX_FRAME {
        return Err(io::Error::new(io::ErrorKind::InvalidData, "frame_size"));
    }
    let mut data = vec![0; len];
    r.read_exact(&mut data)?;
    Ok(data)
}
fn reply(value: Value) -> io::Result<()> {
    let bytes = serde_json::to_vec(&value)?;
    let mut out = io::stdout().lock();
    out.write_all(&(bytes.len() as u32).to_ne_bytes())?;
    out.write_all(&bytes)?;
    out.flush()
}
fn worker(config: &Config, image: &str, input: &mpsc::Receiver<io::Result<Vec<u8>>>) -> Value {
    let mut child = match Command::new(&config.python)
        .arg(&config.worker)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
    {
        Ok(c) => c,
        Err(_) => return json!({"status":"error","reason":"worker_unavailable"}),
    };
    let payload = json!({"image": image}).to_string();
    if child
        .stdin
        .take()
        .unwrap()
        .write_all(payload.as_bytes())
        .is_err()
    {
        let _ = child.kill();
        let _ = child.wait();
        return json!({"status":"error","reason":"worker_input"});
    }
    let stdout = child.stdout.take().unwrap();
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        let mut b = Vec::new();
        let _ = stdout.take(4096).read_to_end(&mut b);
        let _ = tx.send(b);
    });
    let start = Instant::now();
    loop {
        // A disconnected port or unexpected second frame cancels the one-shot job.
        if input.try_recv().is_ok() {
            let _ = child.kill();
            let _ = child.wait();
            return json!({"status":"uncertain","reason":"cancelled"});
        }
        if start.elapsed() > Duration::from_secs(2) {
            let _ = child.kill();
            let _ = child.wait();
            return json!({"status":"uncertain","reason":"timeout"});
        }
        match child.try_wait() {
            Ok(Some(status)) => {
                let data = rx
                    .recv_timeout(Duration::from_millis(100))
                    .unwrap_or_default();
                if status.success()
                    && let Ok(v) = serde_json::from_slice::<Value>(&data)
                    && ["allow", "restricted", "uncertain", "unsupported", "error"]
                        .contains(&v["status"].as_str().unwrap_or(""))
                {
                    return v;
                }
                return json!({"status":"error","reason":"worker_failed"});
            }
            Err(_) => {
                let _ = child.kill();
                let _ = child.wait();
                return json!({"status":"error","reason":"worker_failed"});
            }
            _ => thread::sleep(Duration::from_millis(5)),
        }
    }
}
fn main() {
    if run().is_err() {
        eprintln!("Native bridge stopped: invalid configuration, caller, or frame.");
    }
}
fn run() -> Result<(), Box<dyn std::error::Error>> {
    let path = std::env::current_exe()?.with_file_name("native-config.json");
    let config: Config = serde_json::from_slice(&std::fs::read(path)?)?;
    if std::env::args().nth(1).as_deref() != Some(&config.origin) {
        return Err("caller_denied".into());
    }
    let (tx, rx) = mpsc::sync_channel(2);
    thread::spawn(move || {
        let mut stdin = io::stdin().lock();
        loop {
            let frame = read_frame(&mut stdin);
            let end = frame.is_err();
            if tx.send(frame).is_err() || end {
                break;
            }
        }
    });
    let real_mode = match config.mode.as_deref() {
        None | Some("mock") => false,
        Some("real") => true,
        _ => return Err("invalid_mode".into()),
    };
    let model = if real_mode { real::MODEL } else { MODEL };
    let mut isolated: Option<real::Worker> = None;
    loop {
        let bytes = match rx.recv() {
            Ok(Ok(b)) => b,
            _ => return Ok(()),
        };
        let r: Request = serde_json::from_slice(&bytes)?;
        if r.version != 1
            || r.id.is_empty()
            || r.id.len() > 80
            || !(r.model_version == model || (r.op == "status" && r.model_version == MODEL))
            || r.policy_version != policy_core::POLICY_VERSION
            || r.generation > 9_007_199_254_740_991
            || r.epoch > 9_007_199_254_740_991
        {
            return Err("invalid_request".into());
        }
        let start = Instant::now();
        let mut result = match r.op.as_str() {
            "status" if r.image.is_none() && r.url.is_none() => {
                json!({"status":if real_mode{"uncertain"}else{"simulation"},"reason":if real_mode{"real_accuracy_unvalidated"}else{"mock_worker_only"},"active_model":model,"mode":if real_mode{"real"}else{"mock"},"isolation":if real_mode{"windows-appcontainer-job-v1"}else{"none_mock_only"}})
            }
            "policy" if r.image.is_none() && r.url.is_some() => {
                match policy_core::fixture_decision(r.url.as_deref().unwrap()) {
                    Ok(d) => {
                        json!({"status":if d.blocked {"restricted"} else {"allow"},"reason":d.reason,"url_risk":d.url_risk})
                    }
                    Err(reason) => json!({"status":"error","reason":reason}),
                }
            }
            "prepare" | "classify"
                if r.url.is_none()
                    && ((r.op == "prepare" && r.image.is_none() && real_mode)
                        || r.image
                            .as_ref()
                            .is_some_and(|s| !s.is_empty() && s.len() <= 349_528)) =>
            {
                if real_mode {
                    if isolated.is_none()
                        && let Some(runtime) = config.runtime.as_deref()
                    {
                        isolated = real::Worker::start(std::path::Path::new(runtime)).ok();
                    }
                    let result = match isolated.as_mut() {
                        Some(w) => {
                            if r.op == "prepare" {
                                w.prepare(&rx)
                            } else {
                                w.classify(r.image.as_deref().unwrap(), &rx)
                            }
                        }
                        None => json!({"status":"error","reason":"sandbox_unavailable"}),
                    };
                    if result["status"] == "error"
                        || result["reason"] == "timeout"
                        || result["reason"] == "startup_timeout"
                        || result["terminated"] == true
                        || result["reason"] == "cancelled"
                    {
                        isolated = None;
                    }
                    result
                } else {
                    worker(&config, r.image.as_deref().unwrap(), &rx)
                }
            }
            _ => json!({"status":"error","reason":"invalid_operation"}),
        };
        result["version"] = json!(1);
        result["id"] = json!(r.id);
        result["generation"] = json!(r.generation);
        result["epoch"] = json!(r.epoch);
        result["model_version"] = json!(r.model_version);
        result["policy_version"] = json!(policy_core::POLICY_VERSION);
        result["timing_ms"] = json!(start.elapsed().as_secs_f64() * 1000.0);
        reply(result)?;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn rejects_unbounded_or_truncated_frames() {
        for size in [0u32, 360_001, u32::MAX] {
            assert!(read_frame(&mut &size.to_ne_bytes()[..]).is_err());
        }
        assert!(read_frame(&mut &[3, 0, 0, 0, 1][..]).is_err());
    }
    #[test]
    fn reads_actual_native_frame() {
        assert_eq!(
            read_frame(&mut &[2, 0, 0, 0, b'{', b'}'][..]).unwrap(),
            b"{}"
        );
    }
}
