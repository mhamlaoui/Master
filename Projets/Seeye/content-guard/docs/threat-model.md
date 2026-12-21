# Milestone 2.4 implementation boundary

Same-byte display is now implemented only for cooperative owned loopback fixtures.
See [boundary details](milestone2.4/implementation.md) and [coverage/threat delta](milestone2.4/coverage.md).
This does not create an arbitrary-page rendering barrier or contextual classifier.
Historical findings below remain; sandbox privileges were not expanded.

---

# Milestone 2.3 addendum

Read the [evaluation and pilot threat-model addendum](milestone2.3/threat-model-addendum.md).
Runtime privileges and boundaries remain unchanged. Same-byte pilot display, independent labels
and verified rights are requirements, not delivered guarantees. Existing findings below are preserved.

---

# Milestone 2.2 threat-model update

Browser launch explicitly enables Chromium sandboxing. Renderer Lockdown/Untrusted
policies are verified in headed and headless Windows diagnostics; network service and
browser broker remain outside that renderer boundary. Worker AppContainer isolation
is separate and unchanged. See browser-sandbox.md.

Privacy state unknown at document startup now conceals images until a validated state
arrives. Only privacy state updates may reveal paused images; cancelled classification
results cannot. Older epochs and regressive same-epoch state replies are rejected.
Tests reproduce delayed STATUS, cancellation and stale state replies.

Compositor-pixel evidence, including observed pre-fix exposures and bounded post-fix
runs, is in first-frame-exposure.md. CSS/content-script concealment remains mutable by
the page and is not a privileged rendering boundary. Same-URL changing bytes, unsupported
media paths, page interference and non-fixture origins are not protected. Privacy pause
and the resume grace deliberately reveal images and perform no acquisition.

Manifest validation detects changed files, missing provenance/consent documents and
known duplicate-group leakage, but cannot establish the truth of legal/consent claims
or absence from undocumented model training. Frozen policy/holdout receipts reduce
accidental evaluation leakage; they are not tamper-resistant. One benign false block
and missing positive data preclude live-site effectiveness claims.

The lab capture code uses CDP only on project-owned local fixture tabs. It adds no
product capture permission, screen monitoring or system enforcement.

Historical threat model follows; current 2.2 findings supersede its evaluation and
browser-default status where applicable.

---

# Milestone 2.1 additions (13 October 2026)

Readiness is explicit and bounded separately from inference. Model/decoder preload happens
only after active privacy consent and before image acquisition. No warm worker survives
privacy pause. Timeout paths kill the job and report the process exit state; a readiness
stall/recovery test covers the new boundary. Old native-port callbacks cannot settle
requests belonging to a replacement connection. Original epoch/source checks remain.

Provisioned bytecode is trusted application code, prepared outside the sandbox. It receives
the same runtime RX ACL; workers never gain write permission to cache imports. This is a
startup optimization, not a change in filesystem or network policy. Stage records contain
only allowlisted phase names, numeric timings and process/resource identifiers. They are
bounded by frame/event limits. No request image or URL is added to diagnostics.

The active lab browser is now Chrome for Testing Stable 155.0.8059.39. Permission review and
both fixture browser suites passed. No arbitrary live-site acquisition was enabled.
Historical startup-stall attribution remains incomplete; see milestone-2.1.md.

---

# Threat model — local fixture milestone 2

The webpage is untrusted. Acquisition accepts only the top frame at the exact local
fixture origin and a fixed image URL allowlist, without redirects/credentials/query.
Popup controls require the extension popup sender. The native host validates origin
argument, strict bounded frames, versions and correlations. This is not OS caller
authentication: same-user software can forge the argument or modify development files.

The real Python decoder and ONNX runtime execute in standard Windows AppContainer
with no network capabilities. Only the prepared runtime receives explicit RX access.
Private profile storage and Windows shared system resources remain available; this is
not LPAC. A user-file canary and runtime writes are denied. Inherited handles are
limited to pipes, environment sanitized, child creation denied, and a job caps process
count, committed memory and CPU. Independent wall deadlines terminate hung workers.
See isolation.md and isolation-results.json for exact controls, tests and limitations.
Mock mode is intentionally separate and is not sandboxed. Real mode fails closed if
runtime/sandbox setup fails; it never falls back to the mock or unrestricted execution.

Model checksum is verified per worker initialization. Runtime preparation is trusted,
networked setup; inference has no download path. Dependency/model supply-chain trust
is not eliminated by checksum pinning. Local administrators and the same user can
modify the prototype. No tamper resistance or managed enforcement is claimed.

## Privacy and lifetime

The gate defaults to paused. Pause closes acquisition/submission, increments epoch,
settles queued work, aborts acquisition and disconnects the native port even when idle.
Worker EOF terminates the job; native-host death closes the kill-on-close job handle.
A per-session mutex is released after worker teardown, preventing overlapping real
workers during cancellation. Three actual cold-start pause races accepted no late
results and made no post-gate acquisitions/submissions. This is bounded test evidence,
not a proof of every schedule. No forensic memory-erasure guarantee is made.

Requests and results correlate ID, epoch, generation and model/policy versions.
Source changes, removed elements and navigation reject stale results. The browser
itself still loads images during privacy pause; the invariant concerns the extension's
additional acquisition/classification. Pause restores visibility; domain rules persist.
Private fixture paths never submit. Resume waits five seconds.

Media/URLs are not intentionally persisted. Benchmark records contain durations,
resource counts and worker PIDs, not media or browsing history. Screenshots contain
only owned fixture UI. AppContainer private storage is not a secure-erasure mechanism.

## Remaining risks

DOM concealment is best effort and removable by a hostile page. First-frame exposure
and same-URL content mutation are not covered. Other browsers or disabled extensions
bypass the prototype. Unknown/error/overload results stay concealed during inspection.
The model can misclassify contextual, artistic, medical or culturally variable imagery;
its score cannot establish pornography, consent, age or intent. Accuracy is unvalidated.

The old local Chromium is not approved for live browsing. Replace it and review
extension permissions/acquisition before widening origin/media scope. No screen
monitoring, guardian notifications, persistent service or system-wide enforcement.
A forced launcher crash can leave temporary registration/profile files; README provides
receipt-based cleanup. This is distinct from verified worker kill-on-host-close.

## Browser-launch boundary found in permission review

The fixture harness uses Playwright 1.56.1's default chromiumSandbox:false, which
adds --no-sandbox (verified in its installed Chromium launcher). This is distinct
from the inference worker's enforced Windows AppContainer/job isolation. The 120 browser
restart measurements use that same fixture-only launch configuration. Enabling and
validating the browser sandbox is an additional prerequisite before any live-site
pilot; this milestone does not claim production browser hardening. Only owned local
fixtures were opened. No regular user browser profile or system browser policy changed.
