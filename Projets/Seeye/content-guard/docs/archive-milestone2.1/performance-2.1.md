# Performance and reliability — milestone 2.1 (13 October 2026)

Windows 11 Home, Intel Core i7-1255U, Python 3.14.5 / ONNX Runtime 1.31.0, Rust debug host. Fixed model and owned 96x64 PNG. CPU/memory limits and network/filesystem isolation remain enabled. Cold means a new worker/model session, not flushed OS filesystem caches. All failures are retained; p95 is nearest rank.

## Native starts: source packaging and final implementation

No generated load is the idle arm; ambient applications were not stopped or measured as quiescent. Controlled load: four owned 32 MiB Python processes, 50 ms busy / 50 ms sleep each. Sampler on/off toggles 100 ms process-tree inspection; identical embedded bounded phase timers remain on in both arms. Source and bytecode trials ran successively, not randomized concurrently; final sampler pairs alternate order.

| Implementation | Generated load | Sampler | n | Failures | Native median ms | p95 ms | Full lifecycle median ms | Peak worker RSS MiB | Peak worker commit MiB | Observed orphans |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Source-import baseline | False | False | 6 | 0 | 6621.2 | 8300.6 | 7359.4 | 114.11 | 93.48 | 0 |
| Source-import baseline | False | True | 6 | 0 | 6100.5 | 8230.7 | 6702.3 | 114.12 | 93.46 | 0 |
| Source-import baseline | True | False | 6 | 0 | 5818.2 | 9929.4 | 6648.1 | 115.05 | 94.63 | 0 |
| Source-import baseline | True | True | 6 | 0 | 5624.9 | 7391.0 | 6158.9 | 114.76 | 94.14 | 0 |
| Bytecode trial | False | False | 6 | 0 | 818.4 | 3700.3 | 1226.5 | 112.29 | 92.08 | 0 |
| Bytecode trial | False | True | 6 | 0 | 714.9 | 874.5 | 1150.7 | 111.43 | 91.05 | 0 |
| Bytecode trial | True | False | 6 | 0 | 829.9 | 1359.5 | 1204.0 | 111.15 | 90.73 | 0 |
| Bytecode trial | True | True | 6 | 0 | 1183.7 | 1395.3 | 1603.9 | 111.54 | 90.87 | 0 |
| Final readiness + bytecode | False | False | 30 | 0 | 714.2 | 858.9 | 1102.2 | 112.30 | 92.35 | 0 |
| Final readiness + bytecode | False | True | 30 | 0 | 737.1 | 835.2 | 1109.3 | 112.39 | 92.39 | 0 |
| Final readiness + bytecode | True | False | 30 | 0 | 791.8 | 919.0 | 1137.8 | 112.45 | 92.46 | 0 |
| Final readiness + bytecode | True | True | 30 | 0 | 783.0 | 1034.8 | 1121.9 | 112.73 | 92.79 | 0 |

Native roundtrip excludes the Popen call itself but includes remaining host startup, readiness and image inference. Full lifecycle includes client setup/copy/spawn, observation finalization, host close and cleanup. Neither metric contains browser launch or polling. Worker peaks are OS lifetime values, available with sampler off too. Sampler process-tree snapshots are not required for the worker lifetime peaks.

## Final native stage timings (120 first classifications)

| Stage ms | Median | p95 |
| --- | ---: | ---: |
| lock_wait_ms | 0.1 | 0.2 |
| isolation_setup_ms | 2.8 | 6.2 |
| os_process_create_ms | 20.8 | 28.6 |
| job_assign_resume_ms | 0.1 | 0.2 |
| numpy_import_ms | 153.3 | 200.0 |
| ort_import_ms | 213.4 | 242.3 |
| pillow_import_ms | 44.1 | 65.7 |
| checksum_ms | 22.5 | 29.5 |
| model_load_ms | 80.4 | 99.7 |
| decoder_init_ms | 86.8 | 116.7 |
| python_ready_ms | 608.4 | 705.1 |
| readiness_wait_ms | 684.3 | 798.9 |
| preprocess_ms | 2.4 | 3.8 |
| inference_ms | 27.4 | 36.4 |
| bridge_worker_roundtrip_ms | 31.3 | 40.8 |
| worker_cpu_ms | 562.5 | 687.5 |

Phase timestamps are bounded startup progress records; python_ready_ms measures heavy initialization, while readiness_wait_ms also includes interpreter bootstrap and IPC after process creation. bridge_worker_roundtrip_ms now measures post-readiness classification only. worker_cpu_ms on a direct first classify includes startup CPU; it is OS user+kernel milliseconds, not percent CPU. These nested timings must not be summed.

## Browser restart matrix — separate from native

Chrome for Testing Stable 155.0.8059.39, four independent 30-cycle cells. Every cycle resumes from privacy pause, retains the five-second grace, prepares the model, obtains the first fixture result, pauses and checks that worker PID no longer exists. A fixture added after pause must not acquire/submit. Remaining initial-page jobs are deliberately cancelled by pause; this is first-result restart latency, not completion of all four images. Playwright observation affects resume-to-observed-result timing; extension component timestamps exclude polling.

| Load | Sampler | n | Failures | Resume incl. grace median/p95 ms | Readiness median/p95 ms | Queue median/p95 ms | Pipeline median/p95 ms | Peak worker RSS/commit MiB | Exit checks passed |
| --- | --- | ---: | ---: | --- | --- | --- | --- | --- | ---: |
| False | False | 30 | 0 | 5937.1/6008.1 | 822.4/879.3 | 0.0/0.2 | 869.0/915.8 | 112.46/92.46 | 30 |
| False | True | 30 | 0 | 5956.0/6059.7 | 823.7/932.9 | 0.0/0.2 | 861.8/985.6 | 112.38/92.38 | 30 |
| True | False | 30 | 0 | 5962.6/6140.6 | 866.2/970.7 | 0.0/0.1 | 908.1/1017.8 | 112.55/92.64 | 30 |
| True | True | 30 | 0 | 6036.2/6885.4 | 926.6/1664.9 | 0.0/0.2 | 968.2/1742.7 | 112.52/92.49 | 30 |

Whole browser-run resource sampling (includes automation, browser, hosts/workers and intentional waits):

| Load | Sampler | Wall s | Captured CPU s | Aggregate sampled RSS MiB | Aggregate private MiB |
| --- | --- | ---: | ---: | ---: | ---: |
| False | False | 187.15 | unmeasured | unmeasured | unmeasured |
| False | True | 187.61 | 114.09 | 982.25 | 616.38 |
| True | False | 187.83 | unmeasured | unmeasured | unmeasured |
| True | True | 198.29 | 122.52 | 995.05 | 628.46 |

The initial runner encoded absent off-arm process-tree values as zero; these mean unmeasured, not zero consumption (future runner output uses null). Individual worker peaks and per-cycle worker exit checks remain available in both arms. Aggregate RSS double-counts shared pages, sampling can miss brief processes, observer CPU is excluded but its overhead affects the run. Native and browser cohorts are separate; do not compare medians as simultaneous workloads.

## Failures, cleanup and attribution

The old 30-second resource-instrumented failure did not reproduce in the baseline native cohort. Its exact trigger remains unproven. Provisioning source-only imports was a verified avoidable startup cost; bytecode trials and final runs support the fix. Batch order, filesystem caching, ambient load and lack of original per-stage traces prevent assigning the historical stall to one cause. No timeout was increased. Historical evidence is preserved under archive-milestone2/ and resource-run-failure.md.

One restart-harness smoke attempt failed before producing a sample due to its async polling/index assumption. Explicit bounded polling fixed the harness; the two-cycle smoke passed. This failure is reported separately, not silently counted as a classifier success or discarded latency outlier. Matrix files retain every subsequent attempt.

Injected readiness stall: 30 s deadline, final stage model_load, confirmed terminated process, then successful replacement. Injected warm stall: 2 s deadline and confirmed termination; crash/restart and native-host death are separately tested. Privacy race checks assert no image acquisition while starting and zero post-pause acquisition/submission or accepted stale results. These are finite observed outcomes, not a formal scheduler proof.

Windows job user-mode CPU lifetime budget is 30 s. The 20% system scheduling cap is separate and is not a wall deadline. OS CPU-budget enforcement is sampled and can overshoot; diagnostics report user+kernel CPU, whereas the budget counts user CPU only. The stress-probe numbers below show what was observed, not a guaranteed overshoot bound. Independent bridge wall deadlines and job termination bound unresponsive readiness/inference; kill waits are bounded and termination state is checked.

- sleep probe: wall 508.7 ms, combined CPU 78.1 ms, exit 1, wall_timeout=True.
- cpu probe: wall 2117.0 ms, combined CPU 2031.2 ms, exit 3221225540, wall_timeout=False.

Exact reproduction: reproduce-2.1.md. Model accuracy remains unvalidated; acquisition blocker and heldout protocol: evaluation-readiness.md. No throughput, all-hardware SLA, first-frame exposure, arbitrary-site or accuracy claim.
