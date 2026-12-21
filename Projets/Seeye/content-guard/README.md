# Milestone 2.4: implemented bounded local pipeline

Run `npm.cmd run build`, then `npm.cmd run demo:bounded` or `npm.cmd run demo:bounded:real`.
Close each demo before starting another. Original demos are preserved. See the
[implementation/results](docs/milestone2.4/milestone-2.4.md), [commands](docs/milestone2.4/reproduce.md)
and [coverage](docs/milestone2.4/coverage.md).
Same-byte fixture display and clear-on-pause are implemented. Real scalar scores abstain
under policy v2.3. Release: **NO-GO** (one unresolved startup attempt, plus missing data,
independent review, contextual capability and launch permissions). Older sections follow.

---

# Milestone 2.3: evaluation readiness and disabled pilot specification

The local real and mock demos are unchanged. Read the [2.3 delivery](docs/milestone2.3/milestone-2.3.md),
[policy](evaluation/milestone2.3/content-policy.md), [evaluation plan](evaluation/milestone2.3/evaluation-plan.md)
and [bounded pilot specification](docs/milestone2.3/pilot-spec.md). **Live-site NO-GO remains.**
Positive recall is unvalidated; documented positive data and independent human labels are missing.
No new media, threshold tuning or runtime permissions were added. Earlier sections below are history.

---

# Current milestone: 2.2 evaluation and browser protection validation

The local real classifier and deterministic mock still run with `npm.cmd run demo:real`
and `npm.cmd run demo`. The fixture browser sandbox is enabled and verified.

Read [progress](docs/progress.md), [evaluation](docs/evaluation-results.md),
[rendered exposure](docs/first-frame-exposure.md), [sandbox evidence](docs/browser-sandbox.md),
[performance](docs/performance-2.2.md), and [exact commands](docs/reproduce-2.2.md).

**No-go for live sites:** one false block among eight held-out benign artworks; no
rights/consent-documented adult-positive corpus or independent labels. Accuracy remains
unvalidated. Local compositor tests are bounded evidence, not a no-flash guarantee.

The existing milestone 2.1 and milestone 2 text below is preserved history.

---

# Current milestone: 2.1 reliability and evaluation readiness

Run `npm.cmd run demo:real` for the local real classifier; `npm.cmd run demo` retains
the mock. The active fixture browser is now **Chrome for Testing Stable 155.0.8059.39**.

Read [milestone 2.1](docs/milestone-2.1.md), [current measurements](docs/performance-2.1.md),
[exact reproduction](docs/reproduce-2.1.md), and [evaluation readiness](docs/evaluation-readiness.md).
Startup now uses provisioned bytecode and explicit model readiness, before image
acquisition; 30 s readiness and 2 s inference deadlines remain independent. Accuracy
is still unvalidated. The exact trigger of the old isolated 30 s stall remains unproven.
No arbitrary websites, screen capture, guardian or system-wide enforcement was added.

The material below is retained as milestone-2 history; current 2.1 documents supersede
its browser version, startup behavior, test counts and timing figures.

---

# Seeye — local real-inference fixture prototype

This milestone adds a pinned Yahoo OpenNSFW ONNX classifier inside a Windows
AppContainer and job object. **Accuracy is unvalidated.** A content score is not a
judgment of pornography, intent, age or safety. The deterministic mock remains available.
The original handoff in the parent folder is unchanged.

## Run on this machine

```powershell
cd C:\Users\ilias\Downloads\Seeye\content-guard
npm.cmd run demo:real
```

Click **Resume fixture inspection**, then wait five seconds. The panel labels real
inference and its limitations; harmless colored images show actual model scores.
The colors have no expected semantic classification in this mode. Use `npm.cmd run demo`
for the original reproducible color simulation (blue/allow, red/restricted,
yellow/uncertain, violet/timeout). Mock mode does not claim worker sandboxing.

The launcher uses a temporary browser profile and temporary current-user native-host
registration. Closing the browser or Ctrl+C cleans registration. Do not run demos and
browser tests together. A forced crash can be cleaned with:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/native-registration.ps1 -Mode remove -ReceiptPath work/native-registration.json
```

The current Chromium 141 lab is old and restricted to local fixtures. **Before live
websites: replace it with a maintained browser and review permissions and media
acquisition.** No screen monitoring, guardian notifications or system enforcement exists.

## Fresh setup and verification (Windows x64)

Prerequisites: Rust stable MSVC with C++ linker/SDK, Node 24, Python 3.14. No admin or
cloud account needed. Preparation downloads dependencies and a checksum-pinned model;
inference itself has no network capabilities and never downloads a model.

```powershell
cd C:\Users\ilias\Downloads\Seeye\content-guard
npm.cmd ci
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --only-binary=:all: -r requirements.lock.txt
.\.venv\Scripts\python.exe scripts/generate-fixtures.py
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
.\.venv\Scripts\python.exe scripts/measure-browser.py
.\.venv\Scripts\python.exe scripts/measure-real.py
npm.cmd run demo:real
```

Run the benchmark separately from tests to avoid competing loads. Builds are development
builds; results are local measurements, not a production latency guarantee.

The resource-instrumented browser run exposed a cold-start timeout; see
[failed-run evidence](docs/resource-run-failure.md). Cold-start reliability under load
remains incomplete even though the uninstrumented demo suite passed.

## Evidence and boundaries

- [Progress and verification](docs/progress.md), [performance](docs/performance.md).
- [Classifier comparison, provenance, preprocessing and licenses](docs/model-choice.md).
- [OS isolation and cleanup](docs/isolation.md), [threat model](docs/threat-model.md).
- [Accuracy evaluation status](docs/accuracy-evaluation.md): zero evaluation images;
  false positives, misses and calibration cannot yet be estimated.
- [Coverage matrix](docs/coverage.md), [native protocol](docs/protocol.md).

Only exact allowlisted PNG/JPEG fixtures at `http://127.0.0.1:8765` are acquired.
Images are bounded to 256 KiB encoded and 16 MP decoded. Default pause, five-second
resume grace, private fixture exclusion, bounded queue, cancellation and stale-result
rejection remain. Pausing restores fixture visibility and closes the native connection,
including an idle warm worker. DNR fixture domain rules remain active.

The page can override DOM concealment. First-frame exposure, live media, video, canvas,
PDF, cross-origin content, accuracy and tamper resistance are not validated. Standard
AppContainer still permits shared OS resources and private profile storage; it is not
LPAC or a claim of zero filesystem access. No service, signed installer or auto-update.
