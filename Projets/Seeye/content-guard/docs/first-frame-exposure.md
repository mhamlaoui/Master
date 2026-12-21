# First-frame exposure - milestone 2.2

## Method and scope

Chrome for Testing 155.0.8059.39 with chromiumSandbox=true, 1280 x 1000 headless
viewport. The fixture contains a project-owned red PNG (#de3333), displayed at
256 x 192, and a blue allow control. These colors test concealment only, not accuracy.
CDP Page.startScreencast captures lossless compositor PNGs with everyNthFrame=1, with
immediate acknowledgements and a 12,000-frame cap. A small black/white animation marker
keeps frames changing. Only this local test tab is captured; no desktop monitoring.

The final page uses parser-created static images and genuine loading=lazy offscreen
images. Earlier runs used script-created initial images and remain separate evidence.
The pixel analyzer counts red pixels across the whole PNG; >1,000 matching pixels
constitutes exposure. The full rectangle is 49,152 pixels. DOM state supports diagnosis
but is not the visibility oracle. Confirmed privacy-pause controls must visibly show red,
so an always-empty capture cannot pass. An empty scenario or any unexpected exposure or harness error exits 1.

Six scenarios (initial load, cached reload/navigation, src change, srcset change, DOM
replacement, lazy loading plus scroll) each run three times under no generated load and
three under a 20 ms main-thread busy loop per animation frame: 36 active cases. Resume
and missing-worker-runtime cases add two. Initial/default pause and manual pause are two
intentional-visible controls. This is renderer load, not a claim of full-system saturation.

Browser image responses explicitly allow caching; extension acquisition still uses
cache:no-store. The final run recorded 54 cache-served requests. A separate
Network request-ID/URL check confirms /images/restricted.png was delivered from cache
(see image-cache-verification.json). No live website was used.

## Findings and fixes

Before the fix, two cached reload cases exposed red for two sampled frames each;
one loaded lazy-scroll case exposed it in 30 sampled frames, with privacy-paused DOM
state despite an ACTIVE background. See exposure-diagnostic.json and original PNGs.
An inspected example is work/exposure-diagnostic/frame-00126.png.

Two code paths explained the incorrect visibility: initial running=false treated unknown
privacy state as paused; and cancelled classification replies could label an ACTIVE
page privacy-paused. Content now waits concealed for a validated gate state, converts
cancelled paused results into concealed uncertainty while ACTIVE, and rejects older
epochs/regressive same-epoch state replies. Only a gate update can permit paused visibility.
Five deterministic content tests hold STATUS, return a cancelled result, confirm real
pause visibility, and inject stale state messages; they include pixel screenshots.

## Final results

Final parser-created run: **40/40 cases met their expected visible/concealed outcome**.
Captured 2434 PNGs. There were **zero observed exposures in 38 active cases,
across 2222 in-window active frames**. Both pause controls displayed red.
No setup retry was needed in this final run. Largest observed active inter-frame gap:
92.1 ms. 78 received frames fell outside their scenario's
compositor-time window and were excluded. Raw records retain them.

The prior fixed script-created run also had zero exposure in 38 active cases, with 2,724
captured frames and 2,491 in-window active frames. Its first receive-time analysis reported
three resume frames as exposed. Their compositor timestamps were 10.1-37.0 ms BEFORE the
ACTIVE observation, while delivery occurred afterward. Attribution now uses compositor
timestamps, sorted within the scenario window; both analyses are retained. This correction
is not a visibility delay added to the product.

## Limits and attempts

CDP delivery is asynchronous and may omit/coalesce frames. everyNthFrame=1 is not proof
of observing every hardware refresh. Case boundaries use host wall time and compositor
wall timestamps; clock adjustments and event latency limit sub-frame interpretation.
These are headless composited pixels, not synchronized physical display scanout. The
visible marker is large; this detector does not establish behavior for tiny/transparent
images, every srcset selection variant, all cache modes or arbitrary site interference.
Zero observed frames is bounded test evidence, not a no-flash guarantee.

An initial harness attempt and a partial post-fix attempt stopped when a blue setup image
became unavailable during navigation. They were not silently counted as passes. A later
bounded setup retry path records every attempted retry; final runs needed none. One
pre-fix complete capture hit a late-ack cleanup error; receipt-based key removal recovered
it, and late ack errors are now caught. See render-attempt-ledger.json; all available raw
PNGs/JSON remain. Final cleanup found no project browser/native/worker processes or
native-registration keys.

Privacy pause and the five-second resume grace intentionally reveal images and stop
acquisition. Those intervals are not protection failures. Excluded private fixture pages
are also deliberately uninspected. Unsupported acquisition includes CSS backgrounds,
canvas, video/animation, SVG/data/blob URLs, PDFs, subframes, arbitrary origins and mutable
bytes behind an already-approved URL. Page-authored CSS/DOM interference is outside this
fixture protection claim. The content script is not a privileged rendering boundary.

Reproduce with node scripts/exposure.mjs NEW-TAG followed by
.venv\Scripts\python.exe scripts/analyze-exposure.py NEW-TAG. See reproduce-2.2.md.
