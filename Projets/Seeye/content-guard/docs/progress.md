# Milestone 2.4: local implementation delivered

Implemented the v2.3 policy adapter, same-byte bounded fixture path, cooperative placeholders,
clear-on-pause semantics, invalidation and executable release checks. Existing demos retained.
Read [results and all limitations](milestone2.4/milestone-2.4.md), [coverage](milestone2.4/coverage.md)
and [reproduction](milestone2.4/reproduce.md). Final targeted runs pass; an earlier unexplained
real startup timeout remains a FAILED release gate. Data/human/context/launch gates are BLOCKED.
No live browsing enabled, no holdout tuning, no new dataset. Historical entries below retained.

---

# Milestone 2.3: readiness and bounded pilot specification

Completed policy v2.3, independent labeling templates, data-source investigation and acquisition
plan, predeclared evaluation gates, disabled pilot specification and reproducible preservation audit.
See [delivery](milestone2.3/milestone-2.3.md), [coverage](milestone2.3/coverage.md),
[commands](milestone2.3/reproduce.md) and [plan](../evaluation/milestone2.3/evaluation-plan.md).
No runtime changes, new media or tuning. Existing held-out evidence remains consumed and intact.
No unchanged large regression matrix repeated. Positive recall unvalidated; live-site **NO-GO**.
External rights/consent evidence and independent humans remain required; pilot engineering is specified,
not implemented. All older progress entries below remain historical evidence.

---

# Milestone 2.2: classifier evaluation and browser protection validation

Implemented the evaluation runner/schema, frozen manifests and threshold separation,
licensed benign evaluation, browser sandbox launch/diagnostics and compositor-pixel
exposure testing. Fixed unknown-privacy-state visibility, cancellation-result visibility,
and stale privacy-state updates. Deterministic mock remains available.

See [evaluation results](evaluation-results.md), [browser sandbox](browser-sandbox.md),
[first-frame exposure](first-frame-exposure.md), [performance](performance-2.2.md),
and [reproduction](reproduce-2.2.md). The classifier false-blocked one of eight held-out
benign artworks, specifically the sole nonsexual nude painting. Adult-positive data and
independent labels remain missing; sensitivity and general accuracy are unvalidated.

Recommendation: **NO-GO for a live-site pilot**. Continue the exact local fixture scope
until licensed/consent-documented positive data, independent contextual labels, broader
benign strata and an acquisition/protection design for the chosen pilot paths are ready.
A sandbox-enabled browser and a successful fixture run do not establish live-page safety.

Milestone 2.1 reports are archived intact under archive-milestone2.1; earlier archives
and raw reliability matrices remain. Worker model, runtime and OS limits did not change,
so the large restart matrix was not repeated. No screen-monitoring, guardian, notification,
or system-wide enforcement feature was added.

---

# Current progress — milestone 2.1, 13 October 2026

Implemented read-only runtime precompilation, phase-only startup telemetry, explicit
readiness, separate startup/request deadlines, pre-acquisition readiness gating and
accurate worker-state UI. Fixed stale-native-port callback ownership. Upgraded the
active local fixture browser from Chromium 141 to Stable Chrome for Testing 155.0.8059.39.

The 24-start original baseline did not reproduce the old stall. A 24-start packaging
trial and 120-start final native matrix support the startup fix; all had zero failures
and observed orphans. The old stall's exact trigger is not conclusively isolated.
Native final cells contain 30 starts each (no generated load / moderate controlled
load, resource sampler off/on). The separate browser matrix also completed 120 cycles (30 per cell), with zero
recorded failures, successful worker-exit checks in every cycle and zero post-pause
acquisition/submission. Browser-sandbox validation remains a live-pilot prerequisite
because the fixture harness retains Playwright's no-sandbox default. Matrix evidence is in
reliability-browser-matrix.json and its per-cell JSON files; current summary in
performance-2.1.md. Every raw attempt is retained.

Rust 6, TypeScript 4, Python 22 tests passed; Clippy warnings denied and build passed.
Original 12-browser-check and real 6-group suites pass on Stable 155. New readiness
stall test confirms termination at 30 s and successful recovery. Privacy, isolation,
model digest, caller/correlation checks and fail-closed behavior remain.

Evaluation readiness now identifies institutional benign candidates (Met CC0 art and
image-license-specific ISIC medical images) and the missing rights/provenance/labeled
adult-positive corpus. No accuracy test set has been provisioned or scored; threshold
tuning and heldout protocols are separated. No accuracy claim from color fixtures.

See milestone-2.1.md, reproduce-2.1.md and evaluation-readiness.md for details and
remaining blockers. No screen/guardian/system-enforcement work was added.

---

# Historical milestones below

# Progress

## 2026-10-12 — real inference and worker isolation

Current milestone adds pinned OpenNSFW ONNX CPU inference, retaining the mock fixture
demo and existing tests. Model comparison, licensing/provenance gaps and preprocessing
are documented in model-choice.md; weights are SHA-256 pinned and checked on startup.
No nudity-equals-pornography interpretation is supported. Accuracy remains unvalidated.

Real workers use standard Windows AppContainer (no network capabilities) plus job
limits, explicit pipe handles, sanitized environment, child-process mitigation and
kill-on-close. A named mutex serializes worker lifetime across native hosts. Runtime
RX and outside-file denial are tested; shared OS resources/private AppContainer storage
remain accessible. LPAC was investigated but did not launch successfully here.

The extension retains privacy pauses, cancellation, stale rejection and input/queue
limits. Native messaging now supports persistent sequential requests for warm inference.
The mock command remains `npm.cmd run demo`; real command is `npm.cmd run demo:real`.

### Evidence

- Rust: 6 tests; Clippy warnings denied; TypeScript: 4 tests and production bundle build.
- Python: 21 tests (10 original, 6 real/native recovery, 5 OS isolation).
- Original browser suite: 12 checks preserved.
- Real browser suite: 6 groups, 24 pipeline samples, worker crash/restart and 3 pause races.
- Raw resource/denial evidence: isolation-results.json.
- Native cold/warm measurements: real-benchmark.json; browser: real-browser-results.json.
- Final timing interpretation and reproduction: performance.md and README.

A repeated browser run reached the former 10-second cold deadline during initialization
and safely returned timeout. Cold allowance was increased to 30 seconds; warm remains
2 seconds, with extension IPC/job allowances 35/40 seconds. This is not a claim that
startup is fast. Native CPU budgets are lifetime limits with observed OS sampling
overshoot; wall deadlines are independent. CPU hard rate is configured, but sustained
saturation percentage has not been independently benchmarked.

### Incomplete / blocked before broader use

Cold-start reliability under load: the subsequent process-tree resource-instrumented
browser run timed out during a later cold restart at 30 seconds. The earlier six-group
browser success remains valid, but is not a robustness claim. See resource-run-failure.md
and real-browser-resources.json (exit_code 1). Root cause has not been isolated.

Accuracy: no suitable licensed evaluation set provisioned; zero evaluation samples,
no estimated false positives/misses/calibration. Local owned fixtures prove plumbing,
not detection accuracy. Maintained-browser validation is outstanding: the old local
Chromium must be replaced before live sites, followed by permissions/media-acquisition
review. No screen monitoring, guardian notifications or system enforcement was added.
First-frame exposure, idle browser CPU and production throughput remain unmeasured.

### Reproduction

Use the exact sequential commands in README. Runtime preparation installs only local
project files plus a per-user AppContainer profile and scoped runtime RX ACL. See
isolation.md for profile cleanup and README for temporary native registration cleanup.

---

# Historical milestone 1 (claims below describe that earlier version)
# Progress

## 2026-10-12 — first fixture slice delivered

The original handoff is preserved. No existing implementation or applicable AGENTS.md
was found in Seeye or its parent directories. Implementation is in `content-guard/`.

### Working

- TypeScript MV3 extension, Vite build and visible simulation/status panel.
- Rust domain policy: IDNA, label boundaries, allow exception precedence, invalid/
  oversized URL handling. Weak URL baseline excludes credentials/query/fragment.
- Actual Chromium native messaging to compiled Rust, strict bounded frames and
  correlation/version checks, then a Python/Pillow simulated color worker.
- Harmless PNG/JPEG acquisition with exact local allowlist; malformed/oversized input
  rejection; one active job and 16 queued metadata jobs; worker deadline and cancellation.
- Incremental visible-image discovery, dynamic JPEG addition and source invalidation.
- Default-paused privacy gate, epoch invalidation, five-second resume grace, private
  fixture exclusion; DNR fixture rules remain active during pause.
- Temporary isolated browser profile and reversible current-user native registration.

### Verification evidence

| Check | Result |
| --- | --- |
| Tiny Rust binary compilation and execution | MSVC linker verified |
| `cargo test --locked` (initial equivalent `cargo test`) | 6 passed |
| `cargo clippy --locked --all-targets -- -D warnings` | Passed |
| `npm.cmd run build` | TypeScript check + both Vite builds passed |
| `npm.cmd test` | 4 passed |
| Python worker + compiled-native integration pytest | 10 passed |
| `npm.cmd run test:e2e` | 12 actual-browser checks passed |
| Test cleanup | Both native-host registry keys absent; temporary profiles removed |

Browser checks include simulated allow/restricted/uncertain/timeout, native policy,
malformed/oversized inputs, dynamic/source-change handling, in-flight pause with no
new acquisitions/submissions afterward, domain block and allow exception during pause,
private-page exclusion, navigation cancellation and queue overload. Native subprocess
tests additionally reject forged caller origins, unknown schema fields, oversized
frames and bad protocol versions. The browser run found a stale `currentSrc` bug on
failed image loads; source tracking was corrected and the complete run passed.

### Measured, not inferred

Reference machine: Intel Core i7-1255U, Windows 11 Home 10.0.26300, Rust/Cargo 1.95.0,
Node 24.16.0, npm 11.18.0, Python 3.14.5, Pillow 12.3.0, Playwright 1.56.1,
Chromium 141.0.7390.37. Exact resolved JS/Rust/Python dependencies are locked.

The successful browser suite took 36.224 seconds. Ten light-load source-change-to-
observed-allow samples: median 349.7 ms; nearest-rank p95 400.5 ms; range 315.9–400.5 ms.
These include automation polling, browser/native IPC and fresh Python startup. They
are NOT real-model inference measurements. The illustrative <300 ms p95 budget is
not demonstrated. Raw numbers are in `docs/browser-results.json`.

No first-frame exposure, idle CPU, peak RSS, inference accuracy, calibration or
production throughput measurements were made. No general performance claim is supported.

### Environment issue and workaround

The initially downloaded Chrome for Testing 156 failed Windows side-by-side activation.
Playwright's fallback Node extractor stalled mid-DLL. A verified official Chromium
1194 ZIP was extracted successfully with Python. `scripts/install-test-browser.py`
reproduces this project-local install with a pinned SHA-256. This old browser is only
for the local fixture lab; current supported browser validation remains a pilot prerequisite.

### Run and resume

```powershell
cd C:\Users\ilias\Downloads\Seeye\content-guard
npm.cmd run demo
```

Click **Resume fixture inspection** and wait five seconds. Close the demo browser to
clean up. Full clean-build, testing and crash-recovery commands are in `README.md`.

### Remaining gaps / next milestone

First slice scope is deliberately narrowed: 256 KiB encoded input instead of 8 MiB,
exact local fixtures, no chunking, no cache, no arbitrary web media and no text scan.
URL scoring is callable/tested but not yet used to order the browser queue. No real
model, worker sandbox, guardian enrollment, call detection, screen capture, service,
DNS/firewall change or notification is implemented/enabled. See the coverage matrix.

Next: select one compact licensed model, document provenance/checksum/preprocessing,
then implement and verify Windows worker restrictions before broadening acquisition.
Add digest-bound caching and real latency/accuracy evaluation on licensed adult-only
data. Keep public demonstrations on harmless fixtures. Do not mistake the simulation
for a safe/unsafe-content detector or administrator-resistant protection.

