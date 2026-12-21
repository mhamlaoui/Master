# Future pilot P1 — specified, disabled

One cooperative, owner-controlled HTTPS gallery on one explicitly approved origin,
operated by one consenting adult tester, at most 10 sessions of 20 minutes over seven
days and 100 images/session. No origin has been selected or enabled. The gallery may
contain only approved evaluation assets, with explicit rights for this use; no arbitrary
live websites, accounts, private uploads, ads, embedded third-party media or feeds.
This is a narrow integration pilot, not a safety product deployment.

## Acquisition and identity contract

The owner must supply a fixed asset manifest and gallery changes: initial HTML contains
inert placeholders, never protected image src/srcset, preload URLs or CSS backgrounds.
The manifest binds exact paths, SHA-256 bytes, format and dimensions. Permission must
cover acquisition and automated evaluation separately from ordinary viewing.

Only static single-frame PNG/JPEG, <=256 KiB encoded and <=16 MP decoded, top-level
gallery placeholders. Fetch one exact HTTPS asset path under the approved origin with
credentials omitted, redirects rejected, bounded timeout/bytes, MIME and decoder checks.
No authenticated URLs, tracking parameters or third-party requests. The extension must
classify and render the **same verified bytes**, not allow a second original-URL fetch.
An internally created immutable object URL is output only, not support for acquiring
arbitrary blob inputs. This requires new implementation and security review.

Bind a decision to byte hash, model/preprocessing digest, policy/threshold version,
document nonce, element generation and privacy epoch. A URL is not content identity.
All mutations, navigation, changed manifest, new generation or changed policy invalidate
the binding; abort obsolete work and rehash new bytes even when the URL is unchanged.
Any cache is memory-only, session-bound and keyed by this identity, not URL. Revoke
display object URLs on invalidation and check the binding immediately before release.
Late results may not recreate a revoked binding.

## Display and privacy states

| State | Proposed gallery behavior |
| --- | --- |
| starting / pending | Inert placeholder; no unclassified image source attached. |
| ACTIVE allow | Display the exact classified bytes after final identity/epoch check. |
| ACTIVE conceal | Neutral concealed placeholder, no assertion about a person. |
| ACTIVE uncertain / error / unavailable | Hidden placeholder with truthful uncertain/unavailable status; never auto-allow. |
| privacy pause / excluded context | Cancel acquisition and queues, terminate warm worker, revoke object URLs and clear gallery images; no new fetch. |
| resume | New epoch and explicit active transition; acquire/validate anew before display. |

The proposed pilot uses placeholders on pause. The **existing fixture demo deliberately
reveals images on pause/resume grace** and remains unchanged. This proposed divergence
needs explicit implementation, UX disclosure and privacy-race tests before any pilot;
it must not be described as behavior already delivered.

Exclude incognito/private contexts, accounts, credentialed pages and every nonapproved
route before image acquisition. No background browsing inventory, screen capture,
guardian features or system enforcement. Raw images exist only for the bounded request/
display lifecycle; no media persistence, result uploads, URL history or per-user logs.
Measurement uses aggregate timings/counts and synthetic test IDs. Clearing references
does not promise forensic RAM erasure. The rights custodian's separate evaluation
storage must follow its own authorized retention policy.

## Failures and bounds

Retain one active request, at most 16 queued and 256 tracked elements; visibility
prioritization and obsolete-job cancellation cannot expand these caps. Keep the worker
AppContainer/job controls, independent startup/readiness and request wall deadlines,
child-process restriction and epoch checks. Fail closed on malformed replies, crashes,
timeouts, oversized/unsupported inputs, digest mismatch or missing manifest. No retry
loop may silently extend a deadline or bypass pause. Stop the pilot on any post-pause
acquisition, stale reveal, wrong-byte display, scope escape or unexpected rendered exposure;
preserve privacy-safe diagnostics and require a new review before restart.

Unsupported paths: video, animation, SVG, CSS, canvas, PDF, iframes, arbitrary data/blob
inputs, browser internal pages and uncooperative/adversarial pages. Unsupported content
is explicitly outside protection; the gallery should not contain it. A detected scope
violation stops the session rather than implying coverage of the whole browser.

Future permissions: one exact approved host scope, nativeMessaging and narrowly justified
existing rule functionality only; no all-URLs, capture, browsing-history or broad tab
permissions. Review actual manifest/CSP, owner page scripts, redirects and native-host
registration before launch. Current extension manifest remains loopback-only.

## What can be enforced, and under what assumptions

Within trusted extension/native code and a cooperative gallery, byte caps, allowlist,
hash equality, generation/epoch matching, worker isolation and bounded queues/deadlines
can be tested and enforced. Omitting image sources until approval can enforce that this
gallery's designated placeholders never request protected content for early display.
These are conditional code/dataflow invariants, not protection against hostile same-user
software, a malicious gallery replacing its scripts, browser compromise or OS tampering.

Semantic accuracy, completeness of rights attestations, contextual inference and
absence of every physical-display flash remain uncertain/best effort. Content-script
CSS on arbitrary pages cannot enforce a privileged rendering boundary. Existing sampled
CDP evidence supplies no universal display guarantee. Browser renderer sandbox and
worker isolation protect different boundaries and cannot substitute for identity checks.

## Required evidence before reconsideration

1. Approved policy, admitted corpus, independent labels and untouched-test results pass
   evaluation-plan.md; no missing difficult strata or positive recall claim without positives.
2. Named origin/owner, written acquisition/media permissions, appointed tester, expiration,
   privacy exclusions and reviewed minimal permission/CSP diff. Nothing is enabled by this spec.
3. Implement and test same-byte acquisition/display, immutable binding/invalidation,
   cooperative no-source placeholders and proposed pause semantics. Include cached images,
   mutation, navigation, load, worker failure and excluded-context races with rendered-pixel
   evidence. Measure capture gaps and retain all failed/aborted attempts.
4. Verify maintained browser and active sandbox on the actual pilot setup, independently
   verify worker controls, and run targeted regressions plus native/browser timing separately.
   Repeat large lifecycle matrices only if lifecycle/runtime changes justify them.
5. Review aggregate results and limitations, with explicit owner go/no-go and launch
   authorization. Passing classifier metrics alone cannot authorize scope expansion.
