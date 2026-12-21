# Milestone 2.4 — bounded local pipeline implemented

The local demo now performs verified same-byte acquisition/classification/display,
cooperative placeholder rendering, cancellation/invalidation and clear-on-pause behavior.
Run `npm.cmd run demo:bounded` or `npm.cmd run demo:bounded:real` after building.
The existing demos remain available. See [exact commands](reproduce.md) and
[implementation and boundaries](implementation.md).

The policy v2.3 adapter separates raw score, provisional threshold candidate and policy
decision. A real score of 0.000934432668145746 on the owned blue image yields candidate
allow but policy uncertain, because context is unsupported. Mock release decisions
exercise the display path; they never count as classifier accuracy. Historical artwork
labels, scores, thresholds and consumed holdout are unchanged; 97 historical/locked
files passed the preservation check. No model tuning or new dataset acquisition occurred.

## Verified outcomes

| Check | Result |
| --- | --- |
| Build and original protocol tests | Build passed; 4 TypeScript tests passed |
| Adapter/release and existing evaluator | 34 Python tests passed |
| Isolation and native lifecycle | 12 tests passed, including denied network/files/children, memory/CPU/wall limits, timeout/crash recovery and host-death cleanup |
| Original browser demo | 12 checks passed |
| Final bounded mock and real runs | 14 checks each passed |
| Delayed/corrupt replies | 6 checks passed idle; 6 under 20 ms renderer work per animation frame |
| Controlled-load pixel control | 49,152 exact blue pixels when allowed; 0 after pause |
| Final cleanup | No project worker/native processes, registration keys or registration receipt remained |

The two completed final browser captures contain 1,496 mock and 1,469 real PNG frames;
1,491 and 1,456 fall within their 14 case windows. No red-fixture exposure was observed
in either run. Maximum inter-frame gaps were **104.395 ms mock / 101.504 ms real**.
CDP samples are asynchronous and do not observe every refresh or physical display.
These results are not a zero-exposure guarantee, an accuracy evaluation or arbitrary-page
protection. Real policy abstention means the real gallery stays empty; successful
same-byte visible release is demonstrated with the explicitly labeled mock.

Cases cover initial pause, resume, reload with cache enabled, source and DOM replacement,
same-source revision, lazy scrolling, changed bytes at the same URL, restoration,
navigation, clear-on-pause, resumption, cancellation and in-flight pause. Original-URL
acquisition uses no-store. Excluded private-page acquisition is checked separately.
Browser sandbox remains enabled; worker isolation is a separate tested boundary.

## Measurements and failures retained

Successful real-run measurements contain 3 cold and 11 warm responses. Cold readiness
median/p95: **2,473 / 2,731 ms**; cold inference: **97.5 / 100.7 ms**. Warm inference:
**127.0 / 159.4 ms**; warm background pipeline: **183.6 / 2,957.6 ms**. Warm queue p95
was 2,862.5 ms because a warm request can wait behind a cold startup. Peak worker commit
was 95,404,032 bytes and peak working set 116,830,208 bytes. These are small integration
samples with compositor recording, not a clean standalone native benchmark. The pipeline
timer ends in the background before display; scenario durations include automation and
privacy grace and must not be presented as inference latency. See performance.json.

**One real capture failed waiting 45 seconds for the first resumed result. Its cause
remains unresolved.** That early attempt lacked state diagnostics; all 2,712 PNGs and
its failed report remain. A focused diagnostic subsequently inferred successfully,
and the repeated 14-case run passed without changing deadlines. This does not erase
the failure or establish reliability. The executable unresolved-attempt gate is FAILED.
The next reliability investigation should use the now-added state/element/measurement
diagnostics to distinguish readiness, IPC and visibility scheduling; no timeout increase
was used as a fix.

Two harness findings are separately resolved and retained: an initial navigation window
included the old intentionally visible private page (two red frames), and a tolerant
blue oracle counted 36 nonfixture pixels. Scope-correct navigation and the exact known
fixture RGB control corrected these tests. The original reports remain in attempts.json;
they were not rewritten into passes. New source/hash identity fields and final artifacts
are delivered; the final incognito rejection guard has build/legacy regression coverage,
but no actual incognito-browser test is claimed.

## Release decision and remaining dependencies

`release24.py` reports seven engineering gates PASSED, unresolved attempt accounting
FAILED, and six external/capability gates BLOCKED. It returns exit code 1 and NO-GO.
No launch, live-site origin, screen capture feature, monitoring or enforcement is enabled.

External inputs: rights/age/consent-documented positive corpus and broader benign strata;
two independent human reviewers, adjudicator and rights custodian; approved untouched
test release; named pilot owner and acquisition permissions; explicit launch approval.
Positive recall remains unvalidated. Internal blockers are the unexplained startup
failure and absent contextual classification capability: the current scalar model
cannot pass the contextual policy by threshold changes or blanket abstention.
