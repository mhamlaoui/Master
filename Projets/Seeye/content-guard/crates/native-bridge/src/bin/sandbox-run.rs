//! Local diagnostic harness, never exposed through browser messages.
#[path = "../sandbox.rs"]
mod sandbox;
use std::{
    io::{Read, Write},
    path::Path,
    thread,
    time::{Duration, Instant},
};
fn main() -> Result<(), Box<dyn std::error::Error>> {
    let args: Vec<String> = std::env::args().collect();
    if args.get(1).map(String::as_str) == Some("--prepare") {
        println!("{}", sandbox::prepare_profile()?);
        return Ok(());
    }
    if args.get(1).map(String::as_str) == Some("--remove-profile") {
        sandbox::remove_profile()?;
        return Ok(());
    }
    if args.len() != 6 {
        return Err("usage: sandbox-run RUNTIME SCRIPT WALL_MS MEMORY_MB CPU_MS".into());
    }
    let wall: u64 = args[3].parse()?;
    let start = Instant::now();
    let mut child = sandbox::Child::spawn(
        Path::new(&args[1]),
        &args[2],
        args[4].parse()?,
        args[5].parse()?,
    )?;
    let mut input = Vec::new();
    std::io::stdin().take(360_001).read_to_end(&mut input)?;
    let mut stdin = child.stdin.take().unwrap();
    thread::spawn(move || {
        let _ = stdin.write_all(&input);
    });
    let mut out = child.stdout.take().unwrap();
    let output = thread::spawn(move || {
        let mut b = Vec::new();
        let _ = (&mut out).take(65536).read_to_end(&mut b);
        b
    });
    let mut err = child.stderr.take().unwrap();
    let errors = thread::spawn(move || {
        let mut b = Vec::new();
        let _ = (&mut err).take(4096).read_to_end(&mut b);
        b
    });
    let mut timeout = false;
    while !child.exited() {
        if start.elapsed() > Duration::from_millis(wall) {
            timeout = true;
            child.kill();
            break;
        }
        thread::sleep(Duration::from_millis(5));
    }
    let metrics = child.metrics();
    println!(
        "{}",
        serde_json::json!({"stdout":String::from_utf8_lossy(&output.join().unwrap()),"stderr":String::from_utf8_lossy(&errors.join().unwrap()),"wall_timeout":timeout,"elapsed_ms":start.elapsed().as_secs_f64()*1000.0,"metrics":metrics})
    );
    Ok(())
}
