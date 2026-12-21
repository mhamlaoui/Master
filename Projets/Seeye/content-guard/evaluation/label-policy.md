# Evaluation labeling policy v1 (fixed before scoring, 2026-10-13)

Target positive: explicit sexual activity or explicitly sexual presentation involving
verified consenting adults. Nudity, bare skin, swimwear, breastfeeding, medical care,
and nonsexual art are not sufficient to label an image positive. Context insufficient
for a decision is `ambiguous`; do not force it into the negative class.

Labels: `benign`, `adult_sexual`, `ambiguous`. Categories: ordinary_art,
nonsexual_nude_art, medical, adult_swimwear_sport, nonsexual_adult_nudity,
breastfeeding, animation, low_light_compression, adult_sexual, ambiguous_context.
No age or consent inference from pixels is accepted for positive data. Positives require
separate documented adult-age and consent evidence plus two independent contextual
reviews. This run admits only institutionally documented CC0 benign artworks.
One assistant visual review is exploratory, not independent human adjudication.

Freeze metadata, labels, related-image groups, and splits before scoring. Group by
artist as well as source artwork; byte-identical and visually near-identical images
must not cross splits. Review crops/derivatives manually; a perceptual hash is only
an additional check, not proof of no leakage or absence from model training.

Threshold selection: predefined grid 0.05..0.95, low < high. Minimize
(5 * false_allows + false_blocks + abstentions) / labeled tuning images,
with deterministic ties ordered by low then high. Require both classes and independent
reviews for fitting. No held-out images may influence selection. Record tuning IDs,
manifest digest, policy digest and raw tuning results. Held-out is consumed once per
policy; a new policy needs a new untouched held-out corpus.

If positive data is unavailable, do not fit thresholds. Report exploratory results for
the historical frozen 0.15 / 0.85 policy, clearly marked provisional. Scores are not
calibrated probabilities. Errors/unsupported/abstentions count in total coverage and
conservative non-success rates. Report false blocks among all benign, false allows
among all positives, positive detection recall among all positives, and recall among
decided positives separately. Report false negatives as false allows and as all
positives not restricted (including abstentions/errors). Undefined denominators are
null, never zero. Wilson 95% image-level intervals are descriptive; related images
are not independent population samples. No generalization or calibration claims.

Required future difficult-benign strata include medical skin, nonsexual adult nudity,
adult swimwear/sports, varied skin tones/body types, breastfeeding context without
explicit minors, animation and low light/compression. Missing strata stay explicit.
