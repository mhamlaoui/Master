# Performance — milestone 2.2, 13 October 2026

These are local performance measurements, not accuracy or live-site throughput evidence.
Three licensed variants of Met object 436535: RGB Lanczos resize and JPEG encoding.
Source, image hashes, dimensions and exact transformations: `evaluation/performance-inputs.json`.
Normal desktop conditions, no generated load; unrelated ambient applications were not stopped.
Final measurements ran sequentially after offline frame analysis and regression tests finished.

## Native pipeline

One cold and ten warm requests per size (33 total), three workers. No errors.
Median / nearest-rank p95 in milliseconds; with n=10 the reported p95 is the maximum.

| Input dimensions / bytes | Warm inference | Warm worker total | Warm native roundtrip | Cold native (n=1) |
| --- | --- | --- | --- | --- |
| 128 x 102 / 4727 | 57.2 / 75.1 | 61.7 / 80.1 | 63.6 / 81.7 | 1528.4 |
| 512 x 408 / 65580 | 60.2 / 105.4 | 71.7 / 130.4 | 83.8 / 153.0 | 1636.5 |
| 1024 x 815 / 157977 | 52.3 / 65.5 | 72.2 / 93.9 | 92.0 / 125.1 | 1342.7 |

Native roundtrip includes serialization/IPC and cold readiness when applicable. Worker
timings split import/model loading, decode, preprocessing and inference. OS CPU accounting
has coarse tick granularity; full timings and resource metrics are in `milestone2.2/native-sizes.json`.

Maximum worker RSS: 112.54 MiB; maximum private commit: 92.52 MiB.

## Browser pipeline

Thirty warm requests, ten per size, interleaved through the sandbox-enabled browser and
real native messaging. One initial warmup request excluded. No generated CPU load.
The controlled exposure page animates its small frame marker. No request failures.

| Size | Inference | Acquisition | Native IPC roundtrip | Extension end-to-end | Automation observation |
| --- | --- | --- | --- | --- | --- |
| perfsmall | 165.1 / 185.7 | 13.5 / 37.6 | 182.5 / 208.4 | 196.3 / 222.4 | 310.5 / 385.4 |
| perfmedium | 133.9 / 225.1 | 17.8 / 48.8 | 178.2 / 285.8 | 198.4 / 306.8 | 313.9 / 438.2 |
| perflarge | 140.9 / 191.2 | 33.0 / 61.7 | 223.8 / 289.9 | 260.2 / 313.2 | 359.8 / 454.9 |

All browser samples are warm: readiness=0 ms. Queue median/p95 is at most 0.2 ms.
Extension end-to-end starts at enqueue and includes readiness, acquisition and native work;
automation observation additionally includes Playwright dispatch/polling. Neither is a
physical time-to-paint metric. Raw records: `milestone2.2/browser-sizes.json`.

## Preserved attempts and execution bounds

An earlier native/browser pair ran while offline PNG analysis was active. It is retained
as `native-sizes-ambient.json`, `browser-sizes-ambient.json` and its summary; it is not
mixed into the final distributions. The preliminary size trial used a 599-pixel source
and is retained as `native-sizes-preliminary.json`. The final trial uses the documented
4000 x 3184 source and genuinely downsampled 128/512/1024-pixel inputs.

The 120-start matrices from 2.1 are retained, not rerun: worker runtime, model, packaging,
limits and readiness protocol did not change. The browser sandbox and content-state
changes justified targeted browser/privacy tests. Native timeout/crash/host-death and
OS isolation tests were rerun. Independent 30 s startup / 2 s request wall deadlines
bound execution; the 30 CPU-second job lifetime is a coarse cumulative budget, not a
precise per-request deadline. The CPU probe can overshoot its requested budget before
Windows termination. CPU hard cap is 20% of total system capacity; memory is private
commit, not RSS. No timeout was increased. See preserved `performance-2.1.md` and
current `isolation-results.json` for OS probe samples.

Current OS CPU probe: requested 250 CPU-ms, observed 859.375 CPU-ms and 952.1 ms wall before termination (exit 0xC0000044). The independent 500 ms sleep wall probe terminated at 516.3 ms. Overshoot is observed, not hidden by a nominal CPU-budget claim.

Browser worker inference itself was slower than in the native-only run; therefore the difference cannot all be attributed to Playwright polling or IPC. These sequential desktop samples do not isolate a causal browser overhead, power or scheduling effect. No such causal claim is made.
