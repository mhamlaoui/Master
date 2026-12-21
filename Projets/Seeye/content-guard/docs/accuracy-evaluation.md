# Milestone 2.2 update

See evaluation-results.md for the first exploratory benign results and exact limits,
and evaluation/label-policy.md for predeclared categories and labeling rules.
Accuracy remains unvalidated. The material below is historical.

---

# Milestone 2.1 readiness

See [evaluation-readiness.md](evaluation-readiness.md) for researched institutional
benign sources, the concrete adult-positive acquisition blocker, contextual label
requirements and tuning/heldout separation. No evaluation images were acquired or
scored in 2.1; all accuracy measures below remain unvalidated.

---

# Accuracy: UNVALIDATED

No suitable, appropriately licensed, age-verified evaluation corpus was established
for this milestone. No explicit evaluation images were downloaded. Project-owned
colored rectangles have clear rights and harmless content, but are synthetic pipeline
fixtures, not an NSFW benchmark. Their outputs are excluded from accuracy statistics.

| Measure | Result |
| --- | --- |
| Independent evaluation images | 0 |
| False-positive rate / false blocks | Not estimated |
| Misses / false-negative rate | Not estimated |
| Precision / recall / calibration | Not estimated |
| Uncertainty coverage on representative data | Not estimated |
| Accuracy validated | No |

The selected model's original fine-tuning corpus is unreleased. A public scraping
script or URL collection, such as [nsfw_data_scraper](https://github.com/alex000kim/nsfw_data_scraper),
does not by itself establish permission to redistribute/use the linked images,
adult age verification, consent or a representative frozen test set. It was not run.
Published upstream accuracy figures are not results for this project or its policy.

## Required evaluation protocol before a pilot

1. Establish image-level license/consent and verified adult-only provenance, with a
   local manifest of source, license, category, duplicate/source group and reference label.
2. Include nonsexual nudity, medical education, art, breastfeeding, swimwear, animation,
   varied skin tones, image quality, positive adult sexual content and ambiguous cases.
   Contextual labels must not automatically equate exposed skin with pornography.
3. Split by source/near-duplicate group; freeze the final test set before thresholds
   are tuned. Independently review disputed labels and record disagreement.
4. Report false positives and misses per category, precision/recall and denominators,
   uncertainty coverage and conditional error rates, calibration and session false blocks.
   Count uncertain/unsupported separately; never relabel them as correct safe predictions.
5. Assess raw scores separately from policy outcomes, then compare rules/image/combined
   behavior under identical conditions. No correlated-score summing.

This is an explicitly incomplete requirement. The local demo remains useful for
isolation, protocol, failure-recovery and performance verification only.
