# Existing first-frame evidence — final accounting

No browser matrix was rerun for milestone 2.3: runtime, acquisition and browser
lifecycle are unchanged. Source records remain in `docs/milestone2.2`; hashes are
recorded by `scripts/audit-readiness23.py` and `preserved-baseline.json`.

| Attempt | Captured PNGs | Outcome |
| --- | ---: | --- |
| baseline | 236 | Aborted on blue-image allow setup; no completed JSON. Not a pass. |
| diagnostic | 2,616 | Completed capture; 3 exposure failures. Late ACK cleanup error also retained. |
| fixed | 389 | Partial post-fix attempt, unavailable blue-image setup. Not a full pass. |
| fixed-final | 2,724 | 40 completed cases, script-created images; 38 ACTIVE cases without observed exposure. |
| parser-final | 2,434 | 40 completed cases, parser-created and genuinely lazy images; 38 ACTIVE cases without observed exposure. |

The pre-fix failures were two cached idle reload cases (two exposed frames each) and
one loaded lazy/scroll case (30 frames). Unknown privacy state and cancellation
responses could reveal images. Existing fixes retain concealment until privacy state
is known, reject stale state and prevent cancellation from acting as pause permission.
Five deterministic state/pixel checks supplement the browser evidence.

The authoritative final run is `exposure-parser-final.json`: initial load, cached
reload/navigation, src mutation, srcset mutation, DOM replacement and lazy/scroll,
each repeated three times idle and three times with a 20 ms renderer busy loop per
animation frame (36 cases). One resume-after-ACTIVE and one worker-unavailable case
bring ACTIVE cases to 38. Two intentional pause controls bring total cases to 40.
The last two special ACTIVE cases do not have the six-condition repetition coverage.

All 40 expectations passed, with zero setup retries. There were **2,222 in-window
ACTIVE frames, zero observed ACTIVE exposures**, and visible red images in both pause
controls. There were 54 cache-hit events; a separate cache check identifies the
restricted image. Seventy-eight frames outside compositor-time observation windows
were excluded, not deleted. Total captured frames also include setup and controls.

Capture used Chrome for Testing 155.0.8059.39 on the recorded Windows 11 setup,
headless 1280×1000, sandbox enabled, CDP screencast PNG with everyNthFrame=1 and ACKs.
A 256×192 opaque red fixture gives 49,152 identifiable pixels; the oracle requires
more than 1,000 tolerant red pixels. An animated marker checks frame activity.
The maximum ACTIVE inter-frame gap was **92.086 ms**. This is observed spacing,
not a fixed 92 ms detector resolution or a bound on any missed exposure's duration.
Delivery can coalesce frames; this does not observe every physical refresh.

The earlier fixed-final receive-time analysis falsely assigned three resume frames
to ACTIVE. Their compositor timestamps were 10.1–37 ms before the observation window.
Both analyses remain available. Clock alignment, boundary gaps, pixel threshold,
headless rendering and large opaque fixtures limit conclusions. **None observed
does not mean a zero-exposure guarantee.** Repeated frames/cases are correlated;
do not turn frame counts into a population failure-rate confidence interval.

Pause and the current resume grace deliberately reveal images while acquisition is
stopped. Those controls are not protection failures. They are also not protection.
The fixture uses deterministic mock decisions for repeatable rendering tests; real
worker-unavailability concealment is tested separately. This is not NSFW accuracy evidence.

Unsupported/unvalidated paths: CSS backgrounds, canvas, video/animation, SVG, data/blob
input, PDF, iframes, arbitrary origins, mutable bytes behind an already approved URL,
adversarial page styles/scripts, tiny or translucent targets and general responsive
srcset behavior. A content-script concealment rule is not a privileged render barrier.
The browser sandbox evidence in `docs/browser-sandbox.md` and inference-worker
isolation are separate claims; neither proves first-frame protection.
