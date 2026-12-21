# Milestone 2.1 protocol additions

`prepare` is a real-mode operation with no image or URL. It returns worker_ready only
after imports, model verification/load and decoder initialization. A direct classify
also waits for readiness when needed. Startup and inference deadlines are independent
30 s / 2 s. startup_timeout distinguishes initialization from request timeout; both
terminate the job. Responses include last allowlisted stage and terminated boolean.
Worker stdout emits at most six phase markers then a ready record with numeric timings;
these are consumed by the bridge, not accepted as classification results.
Extension measurements add readiness_ms separately from acquisition/native/queue times.
No new frame-size, origin, correlation, privacy-epoch or image limits were relaxed.

---

# Native protocol v1 — persistent local connection

32-bit native-endian byte count then UTF-8 JSON over stdin/stdout (little-endian on
this Windows target). A connection carries sequential requests/responses. The real
worker stays warm until port closure, error, timeout or resource exhaustion. Closing
stdin cancels an in-flight worker (5 ms receive polling), then terminates its job.

Required fields: version 1; id (1–80 chars); nonnegative safe-integer generation and
epoch; model_version; policy_version `fixture-policy-1`; op status/policy/classify.
Policy accepts url <=8192 bytes. Classify accepts one base64 image <=349528 characters,
256 KiB encoded file and 16 MP decoded PNG/JPEG. Unknown fields are rejected.
Request frames cap at 360000 bytes; real worker replies cap at 8192 bytes.

Status handshake accepts the bootstrap `simulated-colors-1` model identifier and reports
active_model, mode and isolation. Classify must use the active model:
`simulated-colors-1` or `opennsfw-864bb37b-pre1`. No automatic real-to-mock fallback.
Responses echo correlation/version fields with status, short reason and timing_ms.
Statuses: allow, restricted, uncertain, unsupported, error; privacy-paused is an
extension/cancellation state. Real status remains uncertain because accuracy is unvalidated.

Successful real replies add raw model score, accuracy_validated:false, cold, component
timings and OS metrics. Score <=0.15 allows, >=0.85 restricts, otherwise uncertain;
these are provisional fixture thresholds, not calibrated probabilities or an accuracy
claim. Timings separate imports, model load, decode, preprocessing, inference, worker
roundtrip, worker creation/lock wait and CPU. The extension records queue, acquisition,
native and total pipeline durations in a bounded 128-record in-memory diagnostics list.
Diagnostics are available only to the popup sender and contain no image or URL.

Real worker input is newline-delimited JSON with one image property, no path/URL/script.
The diagnostic sandbox-run executable is not exposed by this browser protocol.
