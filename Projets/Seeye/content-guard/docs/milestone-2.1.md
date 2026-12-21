# Milestone 2.1 implementation and evidence — 13 October 2026

## Diagnosis and limits of attribution

The historical 30-second resource-instrumented cold restart remains recorded in
resource-run-failure.md. It did not reproduce in 24 baseline native starts (six per
load/sampler cell). All completed with no observed orphan. Therefore the specific
historical stall's root cause is **not conclusively isolated**; sampling alone cannot
be blamed from that original run. No timeout increase was made in 2.1.

A verified startup defect was found in provisioning: the read-only runtime omitted
all site-package bytecode caches and zipped Python source files. Every fresh sandbox
process had to compile substantial Python code while unable to save caches. The
matched-workload packaging trial replaced this with provisioned bytecode (uncompressed
stdlib bytecode ZIP, checked-hash package caches). Its 24 starts were materially faster.
Baseline and packaging trials were successive batches, not randomized paired trials;
ambient load and filesystem cache remain confounders. The evidence supports the
packaging fix and reduction in import cost, not proof that it caused the lone old stall.

## Changes

- Trusted provisioning precompiles Python; runtime remains read/execute only, with
  `-I -B`, empty AppContainer network capabilities and the same job/child limits.
- Worker preloads imports, verifies model digest, initializes ONNX and decoder plugins
  before announcing readiness. It receives no image until readiness is confirmed.
- Bounded phase-only IPC reports Python boot/imports/checksum/model load/decoder stage,
  readiness, isolation setup, actual OS process creation, job assignment/resume and
  mutex wait. At most eight phase events, bounded frames and numeric timing fields;
  no images, URLs, user files or exception payloads are logged.
- Readiness has a 30-second wall deadline; each subsequent inference has an independent
  2-second wall deadline. This separates budgets without enlarging either old allowance.
  Timeout responses carry last stage, termination confirmation and OS resource metrics.
- The extension waits for readiness after the privacy grace and before acquisition.
  Popup shows starting, pending, paused or unavailable. Warm workers remain only while
  active; pause disconnects even an idle worker. No background preloading while paused.
- Native disconnect callbacks are bound to their own connection; a stale connection
  cannot reject a newer connection's pending request. Correlation/epoch checks remain.
- Existing visibility-first discovery submits only intersecting images. Initial jobs
  share one startup instead of decoding while waiting for cold load. Source changes,
  removal/navigation and privacy changes cancel obsolete work. Within visible jobs,
  FIFO remains; no speculative/offscreen preprocessing or new live media permissions.

## Browser and permission review

The fixture launcher now uses official Chrome for Testing Stable 155.0.8059.39,
verified from Google's channel metadata on 2026-10-12/13. Archive URL and SHA-256 are
pinned in install-test-browser.py. It launches successfully on this machine, replacing
Chromium 141 in the active lab. Playwright remains pinned; its actual browser integration
was re-tested rather than assuming compatibility from version numbers.

Manifest permissions remain nativeMessaging and declarativeNetRequest. Host/content
matches are loopback 127.0.0.1 (Chrome match patterns cannot restrict the port); runtime
sender/origin and acquisition checks enforce port 8765 plus exact paths. No tabs,
webRequest, debugger, desktopCapture, microphone, camera or arbitrary-origin access was
added. Native host registration and temporary browser profile cleanup remain reversible.
Original 12 browser checks and six real-browser groups pass on Stable 155. Tests cover
private-path exclusion, malformed/oversized input, native caller rejection, paused DNR,
queue overload, navigation/source cancellation, actual crash/restart and privacy races.

## Verification

Rust 6 tests, TypeScript 4 tests, Python 22 tests, Clippy with warnings denied and build
passed. The additional native test deliberately stalls readiness in model_load for
30 seconds, verifies process termination and exit code, then restores the synthetic
worker and verifies recovery. Warm timeout and host-death tests independently verify
termination. Fault workers are clearly synthetic and never used as accuracy evidence.

The first restart-harness smoke attempt failed due to its asynchronous polling/index
assumption before producing a measurement; this is a harness failure, not a worker
latency sample. Explicit bounded polling fixed the harness; its two-cycle smoke passed.
Every subsequent matrix attempt is retained, including failures if any.

## Remaining blockers

The exact trigger of the historical resource-run stall remains unproven. The successful
new sample set cannot prove an absence of rare failures or an all-hardware startup SLA.
No first-frame exposure or unrestricted live-site validation. Accuracy acquisition is
blocked; see evaluation-readiness.md for candidate licensed benign sources, missing
adult-positive corpus, label policy and strict tuning/heldout separation. No detection
accuracy is inferred from color fixtures. No screen capture, guardian or system enforcement.

## Browser-launch boundary found in permission review

The fixture harness uses Playwright 1.56.1's default `chromiumSandbox:false`, which
adds `--no-sandbox` (verified in its installed chromium launcher). This is distinct
from the inference worker's enforced Windows AppContainer/job isolation. The 120 browser
restart measurements use that same fixture-only launch configuration. Enabling and
validating the browser sandbox is an additional prerequisite before any live-site
pilot; this milestone does not claim production browser hardening. Only owned local
fixtures were opened. No regular user browser profile or system browser policy changed.
