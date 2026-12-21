use crate::sandbox;
use serde_json::{Value, json};
use std::{
    io::{self, BufRead, BufReader, Read, Write},
    path::Path,
    sync::mpsc,
    thread,
    time::{Duration, Instant},
};
pub const MODEL: &str = "opennsfw-864bb37b-pre1";
pub struct Worker {
    child: sandbox::Child,
    _lock: sandbox::InferenceLock,
    write: mpsc::SyncSender<String>,
    read: mpsc::Receiver<Vec<u8>>,
    pub spawn_ms: f64,
    ready: bool,
    first: bool,
    startup: Value,
}
impl Worker {
    pub fn start(runtime: &Path) -> io::Result<Self> {
        let start = Instant::now();
        let lock = sandbox::InferenceLock::acquire()?;
        let lock_ms = start.elapsed().as_secs_f64() * 1000.0;
        let mut child = sandbox::Child::spawn(runtime, "real_worker.py", 512, 30_000)?;
        let mut stdin = child.stdin.take().unwrap();
        let stdout = child.stdout.take().unwrap();
        let stderr = child.stderr.take().unwrap();
        let (tx_write, rx_write) = mpsc::sync_channel::<String>(1);
        thread::spawn(move || {
            while let Ok(payload) = rx_write.recv() {
                if stdin.write_all(payload.as_bytes()).is_err() || stdin.flush().is_err() {
                    break;
                }
            }
        });
        let (tx_read, rx_read) = mpsc::sync_channel(1);
        thread::spawn(move || {
            let mut reader = BufReader::new(stdout);
            loop {
                let mut bytes = Vec::new();
                let result = (&mut reader).take(8193).read_until(b'\n', &mut bytes);
                if result.is_err() || bytes.is_empty() || bytes.len() > 8192 {
                    break;
                }
                if tx_read.send(bytes).is_err() {
                    break;
                }
            }
        });
        thread::spawn(move || {
            let _ = io::copy(&mut stderr.take(8192), &mut io::sink());
        });
        let mut startup = child.startup_timings.clone();
        startup["lock_wait_ms"] = json!(lock_ms);
        Ok(Self {
            ready: false,
            first: true,
            startup,
            child,
            _lock: lock,
            write: tx_write,
            read: rx_read,
            spawn_ms: start.elapsed().as_secs_f64() * 1000.0,
        })
    }
    fn stopped(&mut self, reason: &str, stage: &str) -> Value {
        self.child.kill();
        json!({"status":if reason.ends_with("timeout") || reason=="cancelled" {"uncertain"} else {"error"},"reason":reason,"stage":stage,"terminated":self.child.exited(),"metrics":self.child.metrics(),"timings":self.startup})
    }
    pub fn prepare(&mut self, input: &mpsc::Receiver<io::Result<Vec<u8>>>) -> Value {
        if self.ready {
            return json!({"status":"allow","reason":"worker_ready","timings":self.startup,"metrics":self.child.metrics()});
        }
        let start = Instant::now();
        let mut phase = "python_boot".to_string();
        let mut phases = 0;
        loop {
            if input.try_recv().is_ok() {
                return self.stopped("cancelled", &phase);
            }
            if start.elapsed() > Duration::from_secs(30) {
                return self.stopped("startup_timeout", &phase);
            }
            match self.read.recv_timeout(Duration::from_millis(5)) {
                Ok(bytes) => {
                    let Ok(value) = serde_json::from_slice::<Value>(&bytes) else {
                        return self.stopped("worker_output", &phase);
                    };
                    if value["event"] == "phase" && phases < 8 {
                        let name = value["phase"].as_str().unwrap_or("");
                        if ![
                            "numpy_import",
                            "onnxruntime_import",
                            "pillow_import",
                            "model_checksum",
                            "model_load",
                            "decoder_plugins",
                        ]
                        .contains(&name)
                        {
                            return self.stopped("worker_output", &phase);
                        }
                        phase = name.to_string();
                        phases += 1;
                        self.startup[format!("phase_{name}_at_ms")] =
                            json!(start.elapsed().as_secs_f64() * 1000.0);
                    } else if value["event"] == "ready" && value["timings"].is_object() {
                        for (k, v) in value["timings"].as_object().unwrap() {
                            if k.len() <= 40
                                && v.as_f64().is_some_and(|n| n.is_finite() && n >= 0.0)
                            {
                                self.startup[k] = v.clone();
                            }
                        }
                        self.startup["readiness_wait_ms"] =
                            json!(start.elapsed().as_secs_f64() * 1000.0);
                        self.startup["process_create_ms"] = json!(self.spawn_ms);
                        self.ready = true;
                        return json!({"status":"allow","reason":"worker_ready","timings":self.startup,"metrics":self.child.metrics()});
                    } else {
                        return self.stopped("worker_output", &phase);
                    }
                }
                Err(mpsc::RecvTimeoutError::Disconnected) => {
                    return self.stopped("worker_failed", &phase);
                }
                Err(mpsc::RecvTimeoutError::Timeout) => {
                    if self.child.exited() {
                        return self.stopped("worker_failed", &phase);
                    }
                }
            }
        }
    }
    pub fn classify(&mut self, image: &str, input: &mpsc::Receiver<io::Result<Vec<u8>>>) -> Value {
        let before = self.child.metrics()["cpu_ms"].as_f64().unwrap_or(0.0);
        let prepared = self.prepare(input);
        if prepared["reason"] != "worker_ready" {
            return prepared;
        }
        let start = Instant::now();
        if self
            .write
            .try_send(format!("{}\n", json!({"image":image})))
            .is_err()
        {
            return self.stopped("worker_input", "ipc");
        }
        loop {
            if input.try_recv().is_ok() {
                return self.stopped("cancelled", "inference");
            }
            if start.elapsed() > Duration::from_secs(2) {
                return self.stopped("timeout", "inference");
            }
            match self.read.recv_timeout(Duration::from_millis(5)) {
                Ok(bytes) => {
                    if let Ok(mut value) = serde_json::from_slice::<Value>(&bytes)
                        && ["allow", "restricted", "uncertain", "unsupported", "error"]
                            .contains(&value["status"].as_str().unwrap_or(""))
                        && value["reason"].as_str().is_some_and(|r| r.len() <= 100)
                        && (value["timings"].is_null() || value["timings"].is_object())
                    {
                        let metrics = self.child.metrics();
                        value["timings"]["bridge_worker_roundtrip_ms"] =
                            json!(start.elapsed().as_secs_f64() * 1000.0);
                        value["timings"]["worker_cpu_ms"] =
                            json!(metrics["cpu_ms"].as_f64().unwrap_or(before) - before);
                        value["cold"] = json!(self.first);
                        if self.first {
                            for (k, v) in self.startup.as_object().unwrap() {
                                value["timings"][k] = v.clone();
                            }
                        } else {
                            value["timings"]["process_create_ms"] = json!(0.0);
                        }
                        self.first = false;
                        value["metrics"] = metrics;
                        return value;
                    }
                    return self.stopped("worker_output", "ipc");
                }
                Err(mpsc::RecvTimeoutError::Disconnected) => {
                    return self.stopped("worker_failed", "inference");
                }
                Err(mpsc::RecvTimeoutError::Timeout) => {
                    if self.child.exited() {
                        return self.stopped("worker_failed", "inference");
                    }
                }
            }
        }
    }
}
