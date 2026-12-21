# Reproduction — milestone 2.1

Run from `C:\Users\ilias\Downloads\Seeye\content-guard`, sequentially. Do not run
benchmarks alongside each other. No administrator access or live website testing.

```powershell
cargo build --locked
npm.cmd run build
.\.venv\Scripts\python.exe scripts/prepare-isolated-runtime.py
.\.venv\Scripts\python.exe scripts/install-test-browser.py
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
npm.cmd test
.\.venv\Scripts\python.exe -m pytest ml/worker tests/integration/test_bridge.py tests/integration/test_real.py tests/integration/test_isolation.py -q
npm.cmd run test:e2e
npm.cmd run test:e2e:real
.\.venv\Scripts\python.exe scripts/reliability.py --count 30 --output reliability-final-native.json
.\.venv\Scripts\python.exe scripts/reliability-browser.py
npm.cmd run demo:real
```

The browser matrix takes about 12–15 minutes because every restart preserves the
five-second privacy grace. It runs four 30-start cells, writing each row immediately.
Native cells alternate sampler order per pair; browser cells use separate sequential
30-cycle runs. "Idle" means no generated load, not a quiescent machine: ambient apps
are untouched. Controlled load is four owned Python processes, each 32 MiB and
50 ms busy / 50 ms sleep, with a safety expiry and finally-block cleanup. This is a
repeatable moderate CPU load, not guaranteed maximum saturation or disk pressure.

Instrumentation on/off means the optional 100 ms process-tree resource sampler.
Bounded native phase timers remain identical in both arms. Off-arm worker peaks come
from OS lifetime metrics; aggregate process-tree peak/CPU cannot be inferred from an
end-only off-arm sample. Aggregate RSS double-counts shared pages. Short-lived processes
may escape sampling. All timing records use monotonic clocks and contain no media/URLs.

For a future source-vs-bytecode control using the current readiness protocol:

```powershell
.\.venv\Scripts\python.exe scripts/prepare-source-control.py
.\.venv\Scripts\python.exe scripts/reliability.py --count 6 --runtime work/runtime-source-control --output source-control-new.json
.\.venv\Scripts\python.exe scripts/reliability.py --count 6 --output bytecode-control-new.json
```

The control builder refuses to overwrite an existing control runtime. This future
comparison is not substituted for the recorded original baseline/packaging trials.
Those captured the prior lazy-start protocol before readiness changes. Benchmark
JSON files are overwritten by repeated runs with the same output name; preserve them
or select another --output name when comparing experiments. Raw unsuccessful attempts
are not filtered out of matrix results.

Only explicit local fixture preparation downloads model/browser dependencies. Inference
runs without network capabilities. Delete the AppContainer profile only after all runs:
`.\target\debug\sandbox-run.exe --remove-profile`. See README for receipt-based native
registration cleanup after an interrupted launcher.
