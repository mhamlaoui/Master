# Current results

See [milestone 2.1 performance](performance-2.1.md). The figures below are historical
milestone-2 results, before bytecode provisioning and explicit readiness. Raw historic
failure notes remain in resource-run-failure.md; do not mix them with newer matrices.

---

# Measured performance — 12 October 2026

Windows 11 Home 10.0.26300, Intel Core i7-1255U; Python 3.14.5, ONNX Runtime 1.31.0, NumPy 2.5.4, Pillow 12.3.0; Rust 1.95 debug native host; Node 24.16.0. Lab Chromium 141.0.7390.37. Ambient applications were left running. These are small local samples, not a latency SLA.

## Native benchmark (5 cold sessions, 50 warm requests)

Project-owned 96x64 blue PNG, real pinned ONNX classifier, AppContainer/job limits enabled. Final run was sequential after browser tests, without our browser resource sampler running. Cold means a fresh process/session, not a flushed OS disk cache. p95 is nearest rank; with only five cold samples it is the maximum.

| Component (ms) | Cold median | Cold p95 | Warm median | Warm p95 |
| --- | ---: | ---: | ---: | ---: |
| process_create_ms | 66.61 | 107.14 | 0.00 | 0.00 |
| import_ms | 5439.70 | 7428.96 | 0.00 | 0.00 |
| model_load_ms | 472.28 | 805.33 | 0.00 | 0.00 |
| decode_ms | 491.83 | 904.92 | 1.02 | 2.12 |
| preprocess_ms | 14.20 | 26.03 | 8.88 | 14.12 |
| inference_ms | 135.10 | 254.59 | 176.84 | 233.33 |
| worker_total_ms | 6258.61 | 9420.27 | 188.05 | 245.06 |
| bridge_worker_roundtrip_ms | 7850.01 | 10517.91 | 189.75 | 246.64 |
| native_roundtrip_ms | 8001.03 | 10595.11 | 191.13 | 248.30 |
| worker_cpu_ms | 6781.25 | 8421.88 | 156.25 | 218.75 |

Peak worker working set: 114.29 MiB; peak private commit: 93.37 MiB. Job cap is 512 MiB private commit, not RSS.

process_create_ms includes AppContainer process/job setup, pipe threads and mutex wait; it is zero for warm calls. It excludes Python initialization, which is partly in bridge_worker_roundtrip_ms outside worker_total_ms. import_ms times heavy NumPy/ORT/Pillow imports; model_load_ms includes checksum/session setup. Cold decode includes lazy image plugin work. Native roundtrip starts after spawning the host: it includes remaining host startup, serialization and IPC but not the Popen call itself. Browser startup is measured only in the process-tree run. CPU uses OS kernel+user time deltas and is not percent CPU. Do not sum medians as if they described one request.

## Successful browser pipeline (24 records)

Four initially queued images plus 20 sequential source changes. Extension timestamps exclude Playwright observation/polling; they include queue, acquisition/base64 and native IPC. The successful run preceded the separate resource-sampled failed run.

| Scope | Metric (ms) | Median | p95 |
| --- | --- | ---: | ---: |
| All 24 (includes cold queue) | queue_ms | 0.10 | 7554.40 |
| All 24 (includes cold queue) | acquisition_ms | 12.05 | 15.80 |
| All 24 (includes cold queue) | native_ms | 146.70 | 163.70 |
| All 24 (includes cold queue) | pipeline_ms | 161.15 | 7702.60 |
| 20 sequential warm changes | queue_ms | 0.05 | 0.10 |
| 20 sequential warm changes | acquisition_ms | 12.10 | 15.80 |
| 20 sequential warm changes | native_ms | 146.70 | 152.70 |
| 20 sequential warm changes | pipeline_ms | 160.45 | 167.00 |

The initial burst queue inherits the multi-second cold startup; warm sequential latency must not be presented as initial-page latency. Browser polling and DOM rendering are not inference time. First-frame exposure remains unmeasured.

## Resources, recovery and pause races

The resource-instrumented browser run FAILED on a later cold restart at the 30 s deadline. See resource-run-failure.md and real-browser-resources.json, exit_code 1. Over 121.49 s wall, captured descendants used 113.81 CPU-seconds; sampled aggregate peak RSS 748.25 MiB and private memory 435.09 MiB. Scope includes browser, automation, hosts/workers and deliberate waits. RSS double-counts shared pages; 100 ms sampling can miss brief processes. Observer overhead and ambient load are not isolated. This is whole-run resource evidence, not per-image cost or steady-state idle CPU.

The earlier browser suite passed actual worker-kill/error/restart recovery. Six native integration tests verify cold/warm, bad input recovery, unavailable-sandbox failure, cancellation/replacement, host-death kill-on-close, and warm timeout/crash recovery using a clearly synthetic fault worker. OS probes verify file/network/child denial, memory exhaustion, wall termination and crash exit42. The 500 ms wall probe finished at 511.9 ms. A 250 ms CPU-budget probe terminated at 4578.1 CPU-ms: Windows lifetime-budget enforcement overshot substantially. It is not a precise millisecond limiter; independent wall limits are essential. The configured 20% hard scheduling cap was not independently saturation-benchmarked.

Three successful cold-start pause races: zero post-gate acquisition, zero submission, zero late accepted results. Automation pause clicks took 1046–2067 ms; these include Playwright action waiting and are NOT internal gate latency or worker-exit latency. Tests confirm outcomes after the gate, not a formal timing proof.

Cold-start reliability under load is INCOMPLETE. Both the earlier 10 s startup failure and the resource-run 30 s failure are retained in the progress/failure notes. Accuracy is independently UNVALIDATED; none of these performance fixtures measure detection quality.

## Reproduce sequentially

```powershell
cd C:\Users\ilias\Downloads\Seeye\content-guard
cargo build --locked
npm.cmd run build
.\.venv\Scripts\python.exe scripts/prepare-isolated-runtime.py
npm.cmd run test:e2e:real
.\.venv\Scripts\python.exe scripts/measure-browser.py
.\.venv\Scripts\python.exe scripts/measure-real.py
.\.venv\Scripts\python.exe -m pytest tests/integration/test_real.py tests/integration/test_isolation.py -q
```

Raw evidence: real-benchmark.json, real-browser-results.json, real-browser-resources.json, isolation-results.json. Scripts overwrite their corresponding evidence on rerun. A failing browser suite does not overwrite the previous successful timing JSON; consult resource-run exit code as well.
