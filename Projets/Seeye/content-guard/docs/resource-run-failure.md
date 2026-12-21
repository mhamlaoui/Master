# Resource-instrumented browser run failure

2026-10-12, Windows local fixture run via `scripts/measure-browser.py`.
The earlier uninstrumented `npm.cmd run test:e2e:real` passed all six groups with
24 timing records (real-browser-results.json). The subsequent instrumented run
failed at browser-real.mjs line 44 while waiting for a cold restart between pause
races. The worker returned `uncertain` / `timeout` at its 30-second wall deadline.
Observed native duration: 31434.7 ms; pipeline: 31585.1 ms. Worker CPU: 8781.25 ms;
peak private commit 44539904 bytes; peak working set 63434752 bytes. The failure
occurred during initialization, before a successful model result. Test wait expired
at 45 seconds. Cleanup completed and the runner exited 1.

`real-browser-resources.json` measures this FAILED run, not the earlier successful
run. Total wall time 121491.0 ms, measured descendant CPU 113812.5 ms; peak aggregate
RSS 784601088 bytes and private memory 456224768 bytes. These include the browser,
Node automation, native hosts, inference workers and intentional waits. The Python
observer is excluded, but adds measurement overhead. RSS double-counts shared pages;
100 ms sampling can miss brief descendants. Ambient applications were not stopped.

Root cause is not established. Scheduling, disk/import work, antivirus and observer
load were not individually isolated. Therefore stable cold-start performance under
load is INCOMPLETE. Timeouts fail closed, and timeout/crash recovery is independently
tested. No numerical latency SLA or general production-readiness claim is made.
