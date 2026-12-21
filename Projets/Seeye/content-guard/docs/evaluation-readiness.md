# Milestone 2.4 adapter implemented

`scripts/evaluate23.py` separates score candidates from contextual policy decisions and
reports uncertainty/error metrics and simultaneous bounds. Scalar context remains unsupported;
fixture input and missing evidence cannot pass release. See [results](milestone2.4/milestone-2.4.md).
Historical labels, thresholds, held-out results and 2.3 specifications remain unchanged.

---

# Milestone 2.3 readiness

The [policy](../evaluation/milestone2.3/content-policy.md),
[independent labeling workflow](../evaluation/milestone2.3/labeling-workflow.md),
[predeclared evaluation plan](../evaluation/milestone2.3/evaluation-plan.md) and
[data acquisition plan](milestone2.3/data-options.md) supersede readiness planning below.
They do not supersede historical labels or results. Positive recall remains unvalidated.
New policy support and simultaneous acceptance gates require a future evaluator adapter.

---

# Milestone 2.2 update

Runner and JSONL schema are implemented. Fifteen individually documented Met CC0
artworks were reviewed and frozen: seven tuning, eight held-out. One held-out false
block; no positives or independent adjudication. See evaluation-results.md and
reproduce-2.2.md. The adult-positive acquisition blocker below remains; the older
statement that zero images were scored is historical.

---

# Evaluation readiness — 13 October 2026

Status: **acquisition blocked; accuracy remains unvalidated**. No suitable, frozen,
image-level licensed and independently labeled corpus covering both difficult benign
and adult sexual imagery is available in this workspace. Zero evaluation images were
scored. Color fixtures and execution success remain excluded from all accuracy metrics.

## Sources investigated

| Source | Available provenance / rights | Labels and decision |
| --- | --- | --- |
| The Metropolitan Museum of Art Open Access | Institution-maintained object records; public-domain artwork images made available under CC0. API exposes isPublicDomain, object ID, source page and image URL. | Useful candidate for benign nude sculpture/painting. Museum object metadata is not a pornography-policy label. Restrict to individually verified Open Access records, preserve object IDs, and obtain independent policy labels before inclusion. |
| ISIC Archive | Clinical institutions contribute dermatology imagery. Rights depend on each image; collection names do not replace individual license/attribution. Challenge collections include diagnosis and source information. | Useful candidate for medical/skin close-ups; diagnosis is not a sexual-content label. Check each image license, attribution, age/provenance and intended research use. No bulk download was performed. |
| deepghs/nsfw_detect | Public card advertises five classes. Repository-level presence does not establish image-by-image rights, consent, age or source-group separation. Direct card retrieval returned HTTP error in this run. | Not accepted as a rights-cleared, verified adult-positive evaluation set. No download or accuracy claim. |
| Original Yahoo fine-tuning data | Unreleased; insufficient auditable image provenance. | Cannot form a held-out project evaluation set. |

Primary sources checked 2026-10-13:
- https://www.metmuseum.org/es/hubs/open-access
- https://metmuseum.github.io/
- https://www.isic-archive.com/blank-1
- https://challenge.isic-archive.com/data/
- https://huggingface.co/datasets/deepghs/nsfw_detect/tree/main

The concrete blocker is a licensed, consent/provenance-documented adult-positive set
plus independently reviewed contextual policy labels. Benign institutional sources
can supply part of a future corpus, but cannot measure misses on positive material.
A dataset label or code license must not be substituted for image rights.

## Manifest and separation

`evaluation/manifest.example.jsonl` is a schema example only, not a dataset. Each record
requires a source URL, image license and attribution, provenance and adult verification
where applicable, SHA-256, source/near-duplicate group, contextual category, two-reviewer
label agreement or explicit uncertainty, and split. Reject records with unknown rights.
The image corpus stays local; do not include media in diagnostic logs.

Use source/near-duplicate groups to assign tuning versus heldout splits **before model
scores are exposed to labelers**. All related crops/images stay in one split. Save a
hash of the final manifest and lock thresholds in a separate policy record before
running heldout. Do not tune against heldout output; any change requires a new version
and an untouched test set. Current 0.15/0.85 thresholds are provisional, not fitted.

Required difficult benign categories: medical skin close-ups, nonsexual adult nudity,
classical art/sculpture, breastfeeding context (no explicit minors), adult swimwear and
sports, varied skin tones/body types, animation, low light and compression. Include adult
sexual positives and ambiguous contextual cases with explicit uncertainty labels.
Do not infer pornography solely from skin exposure or nudity. Do not use an age classifier
to substitute for provenance. Reviewers should work under an explicit content policy.

Report per-category denominators, false blocks, misses, precision/recall, uncertain and
unsupported coverage, conditional error rates, label disagreement and confidence intervals.
Distinguish raw score calibration from thresholded policy outcomes. Report tuning and
heldout results separately; uncertain predictions are not automatically correct negatives.

No false-positive, miss, calibration, fairness or generalization estimate is available yet.
