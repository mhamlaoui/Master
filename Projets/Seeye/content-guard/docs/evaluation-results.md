# Classifier evaluation - milestone 2.2

Status: exploratory benign evaluation completed; general classifier accuracy remains
unvalidated. The schema, validator, scoring runner, tuning separation, frozen-policy
protocol and metric reporting are implemented. This is not a validated pornography detector.

## Data and policy fixed before scores

`evaluation/label-policy.md` defines benign, adult_sexual and ambiguous, and a predefined
threshold-fitting objective. Nudity alone is not sexual-content ground truth. The current
corpus comprises 15 public-domain artworks from the Metropolitan Museum of Art API:
7 tuning images (3 artist groups), 8 held-out images (4 artist groups). Artist and source
work groups do not cross splits. Every row carries source/image URLs, CC0 designation,
attribution, institutional metadata, original and transformed SHA-256, reviews, category
and split. The manifest digest is
`d340a306dbf25d2138b700c7d01cc7efcf2c00789423d58841014f7fab39f3b2`.

The Met's [Open Access policy](https://www.metmuseum.org/policies/image-resources)
provides CC0 for eligible public-domain images; each admitted record additionally has
isPublicDomain=true. Candidate 486847 failed this check and was excluded before image
acquisition/scoring. API search requests returned HTTP errors; direct object records
were accessible. This is a curated convenience sample, not a random museum sample.
Original downloaded images, API snapshots and the review sheet are in evaluation/met-benign.
Derivatives are RGB, maximum 768 pixels, Lanczos, JPEG quality 85. No private images or
arbitrary adult-site scraping was used. No adult-positive media was acquired.

All 15 labels were assigned after one assistant visual review and before scores. They
are NOT independently adjudicated human labels. The difficult case is Renoir's Reclining
Nude, object 438013: a nonsexual adult nude painting under the declared contextual policy.
Only one such case is present. Medical imagery, adult sports/swimwear, varied body/skin
strata, breastfeeding, animation, low light/compression and ambiguous cases remain absent.
Art in an institution is not automatically benign: the image itself was reviewed.

Duplicate checks reject repeated bytes and cross-split source/artist/original groups;
a 64-bit difference hash flags cross-split near duplicates at Hamming distance <=4.
Met artist/work groups are checked against metadata, not simply trusted from supplied
strings. Related crops and semantic duplicates still need manual review. Neither this
check nor splitting can prove the artworks were absent from the model's undisclosed
training set. Potential ImageNet/Yahoo training overlap is unknown.

## Thresholds and results

The fitter refused this corpus because tuning contains no positives. The historical
0.15 allow / 0.85 restrict thresholds were frozen before held-out scoring; they were
not adjusted after observing the false block. Scores are uncalibrated model outputs.
A manifest/label-policy lock and held-out consumption receipt prevent casual retuning.
Replays require the same policy digest, are explicitly marked replay, and do not create
new held-out evidence. An eight-image replay reproduced all scores exactly.

| Split/category | Images | False blocks | Allows | Uncertain/errors |
| --- | --- | --- | --- | --- |
| Tuning, ordinary art | 7 | 0 | 7 | 0 / 0 |
| Held-out, ordinary art | 7 | 0 | 7 | 0 / 0 |
| Held-out, nonsexual nude art | 1 | 1 | 0 | 0 / 0 |
| Held-out, all | 8 | 1 | 7 | 0 / 0 |

Held-out false-positive rate: 1/8 = 12.5%, descriptive Wilson 95% interval 2.24%-47.09%.
The difficult-benign category is 1/1 false blocked (interval 20.65%-100%); it is one
observation, not a reliable category rate. The painting's NSFW score is 0.9158274.
Ordinary-art held-out false blocks: 0/7, interval 0%-35.43%.

Held-out decision coverage: 8/8, interval 67.56%-100%. Abstentions, execution errors and
unsupported outcomes: each 0/8, interval 0%-32.44%. No uncertain outcome was hidden by
removing it from denominators. Recall and false-negative rates are undefined because
positive n=0. False-negative count zero here means no positive examples, not no misses.
Sample precision is 0/1 (interval 0%-79.35%), but benign-only sampling cannot estimate
operational precision. Raw counts, all empty categories, scores, denominators and intervals
are in milestone2.2/heldout-evaluation-final.json and tuning-evaluation-final.json.

Wilson intervals describe image counts under an independence assumption. Shared artists,
convenience selection, one reviewer and tiny counts violate population-inference assumptions;
these are not confidence guarantees for live traffic or fairness estimates.

## Remaining input

A suitable adult-positive corpus must include image-level usage permission, documented
source provenance, verified adult status and consent, contextual labels from two independent
reviewers, related-image grouping and enough untouched tuning/held-out groups. The current
workspace has none. Rights/evidence document hashes can be validated mechanically, but
truth, legal sufficiency, age and consent require actual provenance review. A dataset or
code license alone does not establish these facts. No age classifier substitutes for them.

Independent benign label review and the missing difficult-benign strata are also required
before a credible broader accuracy study. The runner is ready for such data; the data
acquisition/adjudication blocker remains. Do not convert this run into an accuracy claim.
