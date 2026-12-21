# Milestone 2.4 — runnable local commands

Use the existing installed native bridge, isolated runtime and lab browser. Run browser
commands sequentially; they share the lab port and temporary native registration. Close
each demo before starting another. No administrator access or live-site input is needed.

```powershell
Set-Location 'C:\Users\ilias\Downloads\Seeye\content-guard'
npm.cmd run build
npm.cmd run demo:bounded
# Close that browser before the next command.
npm.cmd run demo:bounded:real
```

Resume in the extension panel. Mock blue is displayed from a verified Blob buffer;
mock red remains empty. Real mode displays model scores and conservatively abstains.
Pause clears the bounded gallery. Source replacement, same-source revision, element
replacement and scrolling have controls on the page. The existing `npm.cmd run demo`
and `npm.cmd run demo:real` commands still open the old fixtures.

```powershell
.\.venv\Scripts\python.exe scripts/check24.py unit
.\.venv\Scripts\python.exe scripts/check24.py isolation
npm.cmd test
npm.cmd run test:e2e
npm.cmd run test:bounded
npm.cmd run test:bounded:real
npm.cmd run test:bounded:stale
node tests/integration/bounded-stale.mjs --load
```

Each new bounded test prints its timestamped tag and saves its report under
`docs/milestone2.4`; compositor frames are under `work/<tag>`. To analyze new captures,
substitute the printed paths (do not overwrite a past analysis):

```powershell
.\.venv\Scripts\python.exe scripts/analyze-bounded.py work/bounded-mock-TAG
.\.venv\Scripts\python.exe scripts/analyze-bounded.py work/bounded-real-TAG
$seeyeAdapterOut = Join-Path $env:TEMP ('seeye-adapter-' + [guid]::NewGuid().ToString() + '.json')
.\.venv\Scripts\python.exe scripts/evaluate23.py evaluation/milestone2.4/adapter-demo-input.json --output $seeyeAdapterOut
```

The adapter input is one measured real score on an owned harmless fixture. It is not
an accuracy dataset. For other input use `kind`, `rows`, unique `id`/primary `group`,
independent ground-truth `truth` (allow/conceal/uncertain), `stratum`, and `model_output`
with scalar `score` or operational `status` error/unsupported. `kind=evaluation` does
not verify provenance, human labels, splits or rights; external gates remain blocked.

`run-release.ps1` beside this report contains exact paths to the retained completed
evidence and writes a new temporary release report. A nonzero NO-GO exit is expected.
Large unchanged historical restart matrices were not repeated. Original model/worker
source, 2.2 evidence and the frozen 2.3 policy documents remain historical inputs.
