# Reproduction - milestone 2.2

Run from `C:\Users\ilias\Downloads\Seeye\content-guard`, sequentially. Existing Python,
model, isolated runtime and pinned Stable browser are required as documented in
reproduce-2.1.md. No administrator privileges or live sites are needed. Keep all previous
raw results: benchmark and sandbox scripts use fixed output names; copy docs/milestone2.2
to a new archival directory before running them again. Capture tags and evaluator outputs
must be new. The evaluation runner refuses to overwrite its outputs or silently refit a
consumed held-out corpus.

## Validate and reproduce existing evaluation

```powershell
.\.venv\Scripts\python.exe scripts/evaluate.py validate evaluation/met-benign/manifest.jsonl
.\.venv\Scripts\python.exe scripts/evaluate.py evaluate evaluation/met-benign/manifest.jsonl --scores docs/milestone2.2/heldout-scores.json --policy evaluation/frozen-policy.json --out work/reproduced-evaluation.json
.\.venv\Scripts\python.exe scripts/evaluate.py score evaluation/met-benign/manifest.jsonl --split heldout --policy evaluation/frozen-policy.json --replay --out work/replayed-heldout.json
.\.venv\Scripts\python.exe scripts/evaluate.py evaluate evaluation/met-benign/manifest.jsonl --scores work/replayed-heldout.json --policy evaluation/frozen-policy.json --out work/replayed-evaluation.json
```

The bundled corpus includes original acquired image bytes, transformed input images and
institutional JSON snapshots. `scripts/acquire-benign.py` documents the fixed object list
and CC0 eligibility gate and prepares a draft manifest/contact sheet; it does not score.
The draft must be reviewed before promotion to manifest.jsonl. Label policy was fixed
before this milestone's scoring. Current input metadata and scores are already frozen;
replaying them is not another independent accuracy study.

For a **new** rights-cleared, independently reviewed corpus, prepare JSONL records using
`evaluation/manifest.schema.json`. The Python semantic validator also checks actual media,
local paths, hashes, provenance, related groups and near duplicates. Schema structure alone
is insufficient. Manually verify licenses and adult/consent evidence; do not fabricate
reviewers, use arbitrary scraped media, or relabel known held-out images to improve scores.

```powershell
# Substitute a genuinely new approved corpus path and fresh output files.
.\.venv\Scripts\python.exe scripts/evaluate.py freeze evaluation/new-corpus/manifest.jsonl
.\.venv\Scripts\python.exe scripts/evaluate.py score evaluation/new-corpus/manifest.jsonl --split tuning --out work/new-tuning-scores.json
.\.venv\Scripts\python.exe scripts/evaluate.py tune evaluation/new-corpus/manifest.jsonl --scores work/new-tuning-scores.json --out work/new-frozen-policy.json
.\.venv\Scripts\python.exe scripts/evaluate.py score evaluation/new-corpus/manifest.jsonl --split heldout --policy work/new-frozen-policy.json --out work/new-heldout-scores.json
.\.venv\Scripts\python.exe scripts/evaluate.py evaluate evaluation/new-corpus/manifest.jsonl --scores work/new-heldout-scores.json --policy work/new-frozen-policy.json --out work/new-heldout-evaluation.json
```

A missing positive class or independent reviews blocks fitting. Fitting also refuses a
consumed holdout. `--replay` accepts only the consumed policy digest. The current historical
policy is intentionally not refitted. These controls prevent accidental workflow mistakes,
not deliberate same-user tampering. New policy/model selection needs an untouched holdout.

## Build, browser protection and regression

```powershell
npm.cmd run build
npm.cmd test
cargo test --locked
.\.venv\Scripts\python.exe -m pytest ml/worker tests/integration tests/test_evaluation.py -q
node scripts/verify-browser-sandbox.mjs
node scripts/verify-browser-sandbox.mjs --headed
node scripts/verify-image-cache.mjs
node tests/integration/content-guard.mjs
npm.cmd run test:e2e
npm.cmd run test:e2e:real
node scripts/exposure.mjs my-new-render-run
.\.venv\Scripts\python.exe scripts/analyze-exposure.py my-new-render-run
```

Exposure output: work/exposure-TAG/evidence.json plus lossless PNG frames;
analysis: docs/milestone2.2/exposure-TAG.json. The script changes only its owned native-host
config for the missing-runtime case and restores it in finally; native registration has
receipt-based cleanup. Do not run two lab processes concurrently (same port and host keys).
After an interrupted launch, inspect the owned receipt and use scripts/native-registration.ps1
-Mode remove with the workspace manifest/receipt paths as documented in README.

## Performance and demos

```powershell
.\.venv\Scripts\python.exe scripts/prepare-performance-inputs.py
.\.venv\Scripts\python.exe scripts/measure-sizes.py
node scripts/measure-browser-sizes.mjs
npm.cmd run demo
# After closing the mock demo:
npm.cmd run demo:real
```

The input preparation fetches only the documented Met CC0 original if absent, then creates
three deterministic JPEG variants; sources/hashes are in evaluation/performance-inputs.json.
Measurements include 3 cold + 30 warm native requests and 30 warm browser requests.
Do not run image analysis or other project benchmarks concurrently when comparing latency.
Large 2.1 restart matrices are deliberately not part of the 2.2 default reproduction.
