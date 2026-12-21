# Evaluation files

`manifest.schema.json` describes one JSONL record. `manifest.example.jsonl` contains one
real benign row with local paths as a structural example; it is not another evaluation
set. `met-benign/manifest.jsonl` is the complete frozen 15-image corpus. Its `.lock.json`
binds media metadata/labels/splits to the predeclared labeling policy. `frozen-policy.json`
contains historical provisional thresholds, not fitted or calibrated probabilities.

Use scripts/evaluate.py for semantic validation, freezing, real sandboxed scoring,
tuning-only fitting and held-out evaluation. It checks files and hashes in addition to
record fields, and compares Met eligibility/source/group metadata. Related-image review
and legal/consent truth are human responsibilities; no validator can infer them from a
checkbox. The current corpus is explicitly single-assistant-reviewed and benign-only.
See docs/evaluation-results.md and docs/reproduce-2.2.md for results and commands.

Future positives require documented adult/consent evidence and two independent review
identities; declared independence must be real. Group related images, crops and artists
before splitting; the difference-hash check supplements manual grouping. The runner
scores only local still PNG/JPEG <=256 KiB and <=16 MP. Originals and metadata are kept
for provenance; only prepared inputs go to the isolated classifier. A worker is recycled
after eight images to stay within its cumulative CPU budget. No inference uploads occur.

The current heldout-consumed receipt prevents accidental retuning. Same-policy --replay
is for reproducibility only, not renewed held-out evidence. Local files are not tamper-proof.
