# Milestone 2.2 delivery

Implemented a reproducible evaluation runner and manifest schema, licensed benign
corpus, frozen-policy and held-out controls, sandbox-enabled fixture browser, rendering
capture/analysis and targeted privacy fixes. The deterministic mock and historical
milestone evidence remain available.

The classifier false-blocked one of eight held-out benign artworks: the only nonsexual
nude painting. The sample is small and singly reviewed. Positive recall and general
accuracy remain unvalidated; no suitable rights/consent-documented adult-positive corpus
or independent label review is available. Thresholds were not tuned against this result.

Browser sandbox diagnostics pass in headed/headless Stable Chrome. Renderers are
Lockdown/Untrusted; the browser broker and network service are not covered by that claim.
The worker's AppContainer/job isolation is separate and unchanged.

Rendered-pixel testing found pre-fix exposure on two cached reloads and one loaded
lazy-scroll case. Unknown privacy state and cancelled-result handling could reveal
images while the background was ACTIVE. These paths are fixed, with stale-state guards.
See the first-frame report for final counts, all attempts, timing attribution and limits.

Tests passed: 6 Rust, 4 TypeScript, 36 distinct Python tests (4 worker, 18 native/isolation,
14 evaluation), 12 original browser checks, six real-browser groups, and five deterministic
content/privacy checks. Independent timeouts, worker termination, stale-result rejection,
queue bounds, pause cancellation and private-page exclusion remain covered.

The performance report separates native/inference timing from browser acquisition,
queue, pipeline and automation polling. Large 2.1 matrices were not repeated because
worker lifecycle/runtime did not change; targeted regression was appropriate.

## Decision

**NO-GO for a live-site pilot, including a narrowly scoped one at this stage.**
Required next inputs are a licensed, consent/age-documented positive corpus; independent
contextual labels; missing difficult-benign strata; and a predeclared tuning/held-out
acceptance plan. The chosen pilot must then define supported still-image acquisition,
content identity, privacy behavior and a rendering boundary that addresses the current
DOM/CSS and unsupported-path limitations. This local sampled compositor evidence does
not establish a zero-exposure guarantee. No arbitrary live-site browsing was enabled.

No screen monitoring, guardian notifications, or system-wide enforcement was added.

## Evidence

- [Classifier results and limitations](evaluation-results.md)
- [Browser sandbox verification](browser-sandbox.md)
- [First-frame rendering evidence](first-frame-exposure.md)
- [Measured performance](performance-2.2.md)
- [Exact reproduction commands](reproduce-2.2.md)
- [Coverage matrix](coverage.md)
- [Threat model](threat-model.md)

Working project: C:\Users\ilias\Downloads\Seeye\content-guard.
Current changes and review artifacts are copied into this delivery directory; runtime,
model weights and the browser remain in the working project.
