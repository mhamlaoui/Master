# Local-first content protection — Codex implementation handoff

Prepared 12 October 2026. Working title only; choose branding later.

## 1. Assignment to Codex

Build an academic-year project for 3–4 students: a Windows content-protection application combining domain rules, URL risk scoring, local content classification, privacy pauses, and guardian controls. Start with one Chromium browser and a local, reversible prototype. This document is an implementation specification, not evidence that any protection already works.

Read repository instructions first. Files under `sources/` in the Security project are read-only references. Do not modify synced files or replace the existing AGENTS.md. Create implementation files in a dedicated `content-guard/` directory unless the user selects another repository. Inspect existing work before scaffolding; preserve unrelated changes. Do not create a second implementation if one already exists.

Proceed autonomously with ordinary coding, local dependency setup, fixture-based tests, and documentation. Do not install a persistent service, change real DNS/firewall settings, enable screen monitoring, enroll guardians, or send notifications on the user's everyday machine merely to demonstrate the prototype. Implement these as disabled adapters and test them in an explicitly configured disposable Windows test environment. Do not bypass environment restrictions.

First deliver a working vertical slice, not all roadmap features at once. At every milestone report what works, what was measured, remaining gaps, and exact run instructions. Keep `docs/progress.md` current so another Codex session can resume.

## 2. Product and threat model

Promise: supported domain blocking and supported-browser image inspection, with local inference, visible status, minimal disclosure, and recoverable guardian controls.

Initial managed deployment assumes the child uses a standard Windows account and the guardian controls administrator access. Development mode runs as the current user and provides no meaningful tamper resistance. Do not claim resistance to a hostile OS administrator, offline disk editing, or OS reinstallation. No hidden services, disguised system files, kernel driver, TLS interception, or root certificate installation.

Threats include untrusted webpages, malformed images, forged local IPC, extension removal, altered policy files, poisoned updates, classifier errors, and misuse of monitoring. Treat webpage input and classification outputs as untrusted. Classifier scores do not establish user intent.

Distinguish guardian-managed child mode from any future consenting-adult accountability mode. Do not silently reuse one enrollment model for the other.

## 3. Scope and priorities

| Stage | Included | Explicitly deferred |
| --- | --- | --- |
| First slice | Local fixture pages, domain rules, URL heuristic, supported still images, mock worker, privacy pause, status | Real-device enforcement and background screen capture |
| Evaluated prototype | Character n-gram URL model, real local image model, bounded pipeline, dynamic pages, benchmark report | Universal video/download interception |
| Managed pilot | Protected service/config, supported browser policy, network enforcement, recovery | Resistance above administrator privileges |
| Later extensions | Narrow download scanning, opt-in minimal alerts, dual approval, call adapters | Mobile/macOS, full desktop coverage, custom drivers |

No cloud account is required for the local MVP. No screenshot/image upload or retention. No browsing-history dashboard. No claim to block every explicit image before display.

## 4. Architecture and stack

| Component | Technology | Boundary |
| --- | --- | --- |
| Browser extension | TypeScript, Manifest V3, Vite | Page discovery, media concealment, user status |
| Native bridge | Rust | Browser native messaging; bounded typed messages |
| Policy library | Rust | Pure, independently testable decisions |
| Policy service, later | Rust, supported Windows APIs | Protected configuration and OS enforcement only |
| ML worker | Python prototype; ONNX Runtime deployment candidate | Separate restricted process, CPU initially |
| Evaluation | Python, NumPy, scikit-learn, Pillow, pytest | Reproducible offline experiments |
| Settings interface, later | Tauri 2 + TypeScript | Standard-user UI; narrowly exposed commands |
| Storage | SQLite when persistence is needed | Policy metadata and bounded event metadata |
| Secrets | Windows-protected storage | Never plaintext guardian/recovery secrets |

Validate Rust/ONNX integration and packaging before selecting a production binding. Rust bindings may be community maintained. Python is acceptable for the first working slice. A process boundary alone is not a sandbox: implement restricted tokens/resource limits and verify denied filesystem/network access before claiming isolation.

Use native messaging between extension and bridge, and tightly permissioned named pipes where service IPC is required. No unrestricted localhost service or arbitrary URL-fetch command. The privileged service must not decode images or execute model inference.

Suggested repository layout:

```text
content-guard/
  apps/extension/
  apps/desktop/                 # add after vertical slice
  crates/policy-core/
  crates/native-bridge/
  crates/policy-service/        # add in managed stage
  packages/protocol/
  ml/worker/
  ml/evaluation/
  tests/fixtures/
  tests/integration/
  scripts/
  docs/
  Cargo.toml
  package.json
  README.md
```

Use npm initially; no extra global package manager is needed. Pin resolved dependencies and commit lockfiles. Document model licenses, provenance, checksums, preprocessing, input/output shapes, and compatible runtime versions. Do not commit private media, credentials, runtime event databases, or large datasets.

## 5. Decision pipeline

1. Parse and normalize URLs with established parsers. Bound input length. Preserve original and normalized representations in memory, without logging sensitive URLs.
2. Apply explicit domain policy with label-boundary matching, IDNA handling, defined subdomain semantics, and exception precedence. A domain navigation exception does not automatically exempt its images.
3. Use a keyword/obfuscation baseline, then character n-grams plus logistic regression. `s3xy` is a weak signal, never proof. Strip credentials; ignore fragments and query values by default to avoid handling tokens or private searches.
4. Inspect a bounded amount of supported-page text and visible media locally. URL risk prioritizes inspection; neutral domains and mixed-content platforms still require supported media inspection.
5. Conceal supported media while pending, then classify. Return allow, restricted, uncertain, unsupported, error, or privacy-paused states. Unknown is never silently converted to safe.
6. Apply policy thresholds separately from model scores. Strong content evidence may conceal media; notifications require a separately designed policy and are disabled in the MVP.

DNS observes hostnames, not HTTPS paths. Path-aware decisions belong in the extension. Keep request blocking and asynchronous visual classification separate; declarativeNetRequest is not a generic ML response interception API.

Use the page already loaded instead of a separate scraper. Obtain bytes only through verified browser mechanisms with appropriate permissions. Document cross-origin fetch differences, credentials, signed URLs, and cases where extraction fails. Do not route around browser security restrictions. Start with local PNG/JPEG fixtures; expand only after validation. Explicitly document CSS backgrounds, canvas, iframes, animated formats, PDFs and video as unsupported until implemented.

MutationObserver and IntersectionObserver can support incremental discovery and visibility prioritization. Do not rescan the entire DOM on every mutation. Invalidate element decisions when content changes. Do not trust labels/messages injected by the page. Page concealment is best effort: measure first-frame exposure and DOM interference rather than promising prevention.

## 6. Protocol and resource controls

Define a versioned schema with request ID, navigation generation, privacy epoch, operation enum, bounded metadata, payload size, model version, and policy version. Responses include status, reason code, timing, and correlation IDs. Expose explicit classify/status operations; separate privileged policy changes behind service-side authorization.

Validate framing, lengths, types, origin/extension identity, caller permissions, and state before work. Respect browser native-messaging size limits; do not assume arbitrary images fit in one JSON message. Establish a bounded transfer format in the first feasibility spike. If chunking is needed, enforce total bytes, count, lifetime, and cancellation. Never accept arbitrary file paths or shell commands.

Starting configurable limits, to be revised from measurements: one inference worker, one inference at a time, queue of 16 jobs, 8 MiB encoded image limit, 16-megapixel decoded limit, 64 MiB queued encoded-byte ceiling, and a 2-second processing timeout. These are engineering proposals, not guaranteed optimal settings. Enforce decoded limits inside the decoder; encoded size alone is insufficient. A killable worker is needed when a decoder cannot be interrupted safely.

Cancel stale jobs on navigation, source changes, tab closure, and privacy pause. Prioritize visible media. Cache bounded results by content digest plus model/preprocessing/policy versions; do not reuse a safe decision solely because the URL matches. Do not persist image hashes as a browsing history. On overload, leave affected media pending/uncertain with clear status.

## 7. Call, camera, and recording privacy

Privacy pause affects visual acquisition and analysis, not domain filtering or protected policy. Never switch off the entire program merely because a call exists.

MVP: screen capture disabled entirely; visible manual pause; configured private sites/apps excluded from visual inspection. Exclude communication content from page-text analysis too. A process being open is not proof of an active call, but a conservative app exclusion is an acceptable documented choice.

Later: introduce a `PrivacySignalProvider` interface with source, scope, active/ended/unknown state, timestamp, and expiry. Add one verified browser meeting adapter and one desktop adapter before broadening support. WhatsApp, Telegram, Discord, Teams, Zoom, Meet and other clients require individual feasibility checks. Do not promise a universal video-stream detector or build against undocumented assumptions. Camera use, microphone use, receive-only calls, camera recording, and screen recording are different signals. Network activity is not sufficient evidence.

Pause state machine: ACTIVE -> PAUSING -> PAUSED -> RESUME_GRACE -> ACTIVE. Upon trigger, close the capture gate atomically, increment the privacy epoch, cancel work, discard queued buffers, terminate in-flight worker work where necessary, and reject late results from older epochs. Recheck the gate before acquisition and submission. Drop image references promptly; do not promise forensic erasure of memory, pagefile, or GPU buffers.

A pause cannot undo capture that occurred before detection. Report detector latency separately. Unknown call state after a failure remains conservatively paused until reconciled or visibly resolved by the user. Resume after all active signals clear plus a configurable grace period (initially 5 seconds). Never resume secretly to defeat an intentionally open call.

Show “Visual protection paused for privacy; domain filtering remains active.” Do not log participants, window titles, call URLs, audio, or images. Optional pause-duration metadata must be bounded and explained. Screen capture stays off if private-window exclusion cannot be verified. Window masking after capture is not equivalent to avoiding acquisition.

Test manual pause, delayed worker results, simultaneous calls, camera-off/receive-only calls, minimized apps, multiple monitors, provider crashes, recording without a call, and resume races. Accept only if no new affected acquisition/submission occurs after the pause gate closes.

## 8. Model evaluation and runtime complexity

Start with a deterministic mock to prove plumbing; label it unmistakably as simulated. Then select a compact licensed pretrained image classifier. Do not train a large model from scratch. Compare keyword and linear URL baselines before adding complexity. Keep model confidence distinct from calibrated probability.

Split URL data by registrable domain using a public-suffix-aware implementation. Split images by source/near-duplicate group. Freeze a final test set. Include medical education, art, swimwear, breastfeeding, animation, varied skin tones and image quality. Use lawful adult-only evaluation material with appropriate licensing; public demos use harmless fixtures and simulated restricted outputs. No collection of children's private screenshots.

Report precision/recall, false positives/negatives by category, calibration, uncertainty coverage, and false blocks per browsing session. Compare rules only, URL only, image only, and combined policy on documented common conditions. Do not sum correlated scores as independent evidence or tune on the final test set.

For URL length L, bounded text T, N images, decoded pixels P_i and inference work F: URL hashing/normalization/fixed-range n-grams are approximately O(L); text O(T); image pipeline O(sum(P_i + F)). Domain hash lookup includes hashing; suffix matching must avoid repeated unbounded rescanning. Fixed-model inference has a large practical constant. Bound queues and bytes to bound memory.

Unmeasured initial budgets on a declared reference laptop:

| Metric | Target |
| --- | --- |
| Rules + URL score | <5 ms per navigation |
| Bounded page-text work | <20 ms; avoid long main-thread tasks |
| Image inference | 30–150 ms/image target, hardware dependent |
| End-to-end image decision | p95 <300 ms under light load |
| Idle added CPU | <1% with measurement convention documented |
| Added RAM | Initial 200–500 MiB budget; measure peak RSS |

CPU demand approximately equals images/second multiplied by CPU-seconds/image. At 0.08 CPU-seconds/image, 5 images/second consumes 0.4 core-equivalents, not necessarily 40% of the whole CPU. Separate wall latency, queue wait, decode time, inference time, and total CPU time. A 4000x3000 RGBA buffer alone occupies about 48 MB decimal.

Benchmark cold/warm starts, image grids, infinite scroll, duplicate media, large inputs, multiple tabs, cache invalidation, worker crash and offline operation. Record hardware, OS/browser/runtime/model versions, sample counts and median/p95 latency. Measure navigation-to-concealment separately from concealment-to-decision.

## 9. Managed enforcement, recovery, updates — later stages

Keep service privileges minimal. Investigate supported Windows firewall/WFP user-mode mechanisms before any driver. Validate Windows edition and browser enterprise-policy requirements. Test DNS caches, IPv6, encrypted DNS, alternate browsers, VPNs, network switching, sleep/resume and offline behavior; document bypass boundaries.

Guardian settings need authorization independent of the UI. Protect service IPC and stored policy with Windows permissions. Normal installation and uninstall paths must remain visible. Use a recovery procedure established during enrollment. Optional dual approval requires independently enrolled approvers, device/action/request binding, expiration, replay prevention, one-time consumption and tested recovery. Two codes sent to the same inbox are not two independent authorities.

Download scanning is a later limited-format feature. Watching a directory does not enforce quarantine before opening. Never claim pre-open blocking without an access-control mechanism. Do not delete files because of a model score. Unsupported/partial/encrypted files need explicit states.

Alerts are opt-in, aggregated, rate-limited metadata only. Do not send screenshots, page titles, search strings or full URLs. Use neutral language such as “Potentially restricted content was blocked.” Offline notification failure must not stop local filtering. No shared email credentials embedded in clients.

Authenticate model, blocklist and binary updates; validate sizes/hashes/signatures before activation; retain last working versions; design key rotation and authorized recovery rollback. Study TUF. Keep release secrets outside pull-request jobs. Add dependency and secret checks, SBOM generation and clean Windows release verification as distribution becomes real.

Failures must be honest: worker loss -> degraded visual protection; invalid model/list -> last known good; extension absent -> unavailable; timeout -> uncertain; privacy provider unknown -> privacy-safe paused state. Do not show green protection status when required components are absent.

## 10. Build plan and first Codex session

Indicative academic calendar: feasibility 2 weeks; rules/URL evaluation 2–3; browser pipeline 3–5; inference hardening 2–4; managed endpoint 3–5; guardian controls 2–3; final evaluation/packaging 4–6. Work overlaps; revise estimates after feasibility. Team ownership: endpoint, browser/UI, ML/evaluation, integration/release, combining the last role for a team of three.

Execute first:

1. Inspect instructions and current repository; create `docs/progress.md`, threat model and coverage matrix.
2. Run environment doctor checks; compile/run a tiny Rust binary to prove the linker works. Presence of Build Tools alone is not proof.
3. Scaffold extension, protocol, policy core, mock bridge/worker and harmless local fixture server. Document exact commands.
4. Implement domain matching and URL baseline with tests for subdomain boundaries, IDNA, malformed/oversized URLs, precedence and shared platforms.
5. Implement PNG/JPEG concealment/discovery on fixture pages, bounded queue and deterministic mock results.
6. Implement manual privacy gate and stale-result rejection before real image acquisition is enabled.
7. Run an end-to-end fixture demo: allow, restricted mock, uncertain, timeout, navigation cancellation, pause/resume. Demonstrate native messaging with actual browser framing.
8. Add one real model only after its license, preprocessing and packaging are established; benchmark rather than inventing results.
9. End with runnable instructions, passing meaningful tests, implementation gaps and the next specific milestone.

First-slice definition of done: fresh checkout can build; fixture demo is reproducible; no admin or cloud account required; status distinguishes simulation/real inference; queue/input limits work; privacy pause rejects late results; no raw media in logs or saved output; no production DNS/firewall changes; supported-media limitations documented.

Use Vitest for pure extension/protocol logic, Rust unit tests for policy, pytest for worker/evaluation and Playwright where practical for browser integration. Verify MV3/native-messaging behavior in the actual target browser as automation support varies. Test security boundaries and failure cases rather than writing tests that merely mirror implementation.

## 11. Windows setup for this machine

Observed 12 October 2026 (not a full build verification):

| Tool | Observed status | Action |
| --- | --- | --- |
| Rust / Cargo | 1.95.0 / 1.95.0 | Keep; verify MSVC target and linker |
| Node / npm | 24.16.0 / 11.18.0 | Keep; validate selected tooling engine ranges |
| Python | 3.14.5; only 3.14 listed by launcher | Try binary-package compatibility in isolated venv |
| Git | 2.54.0.windows.1 | Ready |
| WinGet | Command present | Available for optional installs |
| Visual Studio C++ Build Tools | VS 18 BuildTools with x86/x64 C++ component | Compile smoke test still required |
| Windows SDK | 10.0.26100.0 directory present | Verify with real compile |
| WebView2 Runtime | 154.0.4258.62 registered | Present for later Tauri UI |
| ripgrep | Not found on PATH | Optional convenience |

No global reinstall is indicated. Use Edge already installed or install Chrome if choosing Chrome as the reference browser. Use a separate browser profile for testing. VS Code plus rust-analyzer, Python and ESLint extensions are optional. Docker, CUDA, WSL, a GPU, Kubernetes, a database server and a cloud account are unnecessary for the MVP.

Run in PowerShell from the newly created implementation directory:

```powershell
rustc --version
cargo --version
rustup show
node --version
npm.cmd --version
git --version
py -0p
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install --dry-run --only-binary=:all: onnxruntime numpy pillow scikit-learn
```

If compatible wheels resolve, install in that venv:

```powershell
.\.venv\Scripts\python.exe -m pip install --only-binary=:all: onnxruntime numpy pillow scikit-learn
.\.venv\Scripts\python.exe -m pip install pytest
.\.venv\Scripts\python.exe -c "import onnxruntime, numpy, PIL, sklearn; print(onnxruntime.get_available_providers())"
```

If Python 3.14 wheel compatibility fails, do not build the entire ML stack from source. Check package release requirements, install Python 3.12 side-by-side as a compatibility candidate, and use a new venv without removing system Python:

```powershell
winget install --exact --id Python.Python.3.12
py -3.12 -m venv .venv312
.\.venv312\Scripts\python.exe -m pip install --upgrade pip
.\.venv312\Scripts\python.exe -m pip install --only-binary=:all: onnxruntime numpy pillow scikit-learn
.\.venv312\Scripts\python.exe -m pip install pytest
```

Use a new terminal if the launcher does not yet detect a new installation. A network/proxy error is not a compatibility failure. Record tested package versions in the project lock/requirements file after verification. These installation commands have not been executed during handoff preparation.

Optional search utility:

```powershell
winget install --exact --id BurntSushi.ripgrep.MSVC
```

Use `npm.cmd` if PowerShell blocks npm.ps1; do not loosen system-wide execution policy. Let Codex install project-local TypeScript/Vite/test dependencies after scaffolding. Add Tauri dependencies only when implementing its UI. If a Rust build fails, verify the MSVC toolchain, Desktop development with C++ workload and Windows SDK through Visual Studio Installer before reinstalling anything.

For managed enforcement tests later, prepare a disposable Windows VM with snapshots and separate administrator/standard accounts. Verify hypervisor support and licensing then; it is not a prerequisite for the first slice.

## 12. Official implementation references

Recheck exact API and package support when implementing. These references guide feasibility, not proof of our behavior.

- Tauri Windows prerequisites: https://v2.tauri.app/start/prerequisites/
- ONNX Runtime installation: https://onnxruntime.ai/docs/install/
- ONNX community integrations: https://onnxruntime.ai/docs/get-started/community-projects.html
- Native messaging: https://developer.chrome.com/docs/extensions/develop/concepts/native-messaging
- Declarative network rules: https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest
- Windows Filtering Platform: https://learn.microsoft.com/en-us/windows/win32/fwp/about-windows-filtering-platform
- Tauri security: https://v2.tauri.app/security/
- The Update Framework: https://theupdateframework.io/docs/overview/
- Candidate domain lists; audit sources/licenses first: https://github.com/StevenBlack/hosts

Competitor context: Covenant Eyes inspired accountability/guardian workflows; ScreenZen inspired understandable controls and friction. Do not assume proprietary implementation details or reproduce unverified marketing guarantees. The intended differentiation is measured protection with less disclosure, not merely local inference.
