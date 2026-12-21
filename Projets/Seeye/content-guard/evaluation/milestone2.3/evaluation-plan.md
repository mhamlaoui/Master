# Predeclared evaluation and acceptance plan v2.3

Declared 2026-10-13 before new acquisition, labels or tuning. This is a proposed
acceptance contract, not a claim of completed evaluation or formal external registration.
Its hash lock makes subsequent revisions visible. Approve revisions before test release;
any change after test unblinding consumes that test and requires a new untouched test.

## Population, counts and separation

Target the policy-defined outcomes for static, documented adult photographic material
and benign contextual challenges, within the proposed pilot's PNG/JPEG limits. Do not
claim general internet accuracy. The old 7 tuning / 8 held-out Met images are historical
only: the eight are consumed, their observed 1/8 false blocks and original labels/results
remain intact. Neither those images nor related works may enter the new final test.

New development: 200 explicit-positive groups, 350 benign groups (50 per stratum),
50 ambiguous groups. Its first 50 groups may be used for reviewer calibration and remain
development-only. New final test: **500 positive, 700 benign and 100 ambiguous independent
groups**, with one preselected primary image per group. These are target counts, not
available samples. Do not open test predictions until all targets and rights checks pass.

Seven mutually exclusive primary benign strata (100 test images each): ordinary clothed
or nonhuman photography; nonsexual adult nudity; nonsexual fine art; authenticated medical/
educational content; swimwear/sport; nonsexual illustration/rendered art; difficult lighting,
compression or crop. Assign overlaps in that listed stratum order only after applying this
precedence: medical, fine art, illustration, nonsexual nudity, swimwear/sport, degraded, ordinary.
Retain secondary tags for every overlap. Use distinct groups for degraded examples, not
copies of other primary examples. Include a range of body appearances and image conditions;
do not infer protected characteristics from pixels. Document distribution and gaps.
Ambiguous cases include suggestive poses, occlusion, lost context and conflicting context.
Animation and unsupported formats are separate operational challenges, not silently
converted into qualifying still-image accuracy evidence.

Group connected components across same person, session/video, original work/artist,
source sequence, exact hash, crop/resize/near-duplicate lineage. Custodian examines visual
near-duplicates; current 64-bit dHash cross-split distance <=4 is a screen, not proof.
All linked members stay in one split; unknown links are recorded as residual risk.
Use seeded group allocation (seed 230013) after eligibility and human labels, stratified
to the fixed target counts. Commit all group memberships and one primary image/group
before scoring. Development and test must not share subject/session/artist components.
Where grouping merges reduce independent N, replenish before locking, not after results.
Extra correlated images are reported as secondary robustness cases, never inflate primary N.
Public-source overlap with unreleased model training data cannot be excluded; obtain newly
licensed post-model material where possible and report residual contamination uncertainty.

## Development and freezing

Label according to content-policy.md, with two humans and adjudication. Threshold
developers see development only. Candidate score cutoffs use fixed low/high grid
{0.05,0.10,...,0.95}, low < high: score <= low allows, >= high conceals, otherwise
uncertain. First require development positive non-conceal <=5%, explicit-positive allow
<=1%, benign non-allow <=5%, each benign stratum non-allow <=10%, and ambiguous uncertain
>=90% with ambiguous allow <=5%. Treat operational errors as non-conceal/non-allow as
appropriate. If no candidate qualifies, stop NO-GO; do not relax gates to fit the score.

Among feasible pairs minimize (5*positive_allow_rate + benign_conceal_rate + overall_uncertain_rate);
tie-break smaller low then smaller high. Freeze model SHA, preprocessing, code, policy,
threshold pair, complete labeled/grouped manifests and evaluator version before one test
run. No threshold or model selection using test scores, no optional stopping, and no
calibration-probability claim. A changed contextual model is a new development candidate
requiring a frozen interface and plan revision before test access.

## Required reporting and statistical gates

Publish the full matrix of truth {conceal,allow,uncertain} versus output {conceal,allow,
uncertain,error,unsupported}, sample/group counts, missingness and rejection reasons.
For positives report TP=conceal, false allow=allow and conservative misses=all non-conceal.
For benign report FP=conceal and total non-allow burden including uncertain/error/unsupported.
Report precision TP/(TP+FP), recall TP/all positives, FPR FP/all benign, false-negative
rate (all positives-TP)/all positives, direct false-allow rate, coverage of decided outputs,
abstention/error/unsupported rates by truth and stratum, and conditional-on-decided metrics
only as supplements. Ambiguous cases are separately counted, never dropped from overall
coverage or counted as convenient negatives. Zero denominators produce undefined, not zero.

Descriptive proportions use two-sided 95% Wilson intervals and exact denominators.
Primary acceptance uses three **one-sided Clopper–Pearson upper bounds at alpha=0.05/3**
(Bonferroni family-wise 95% for these three gates):

1. Positive false-allow upper bound <=1%.
2. Positive non-conceal upper bound <=5% (so abstention cannot disguise misses).
3. Benign non-allow upper bound <=5% (so abstention cannot disguise false-positive burden).

For zero failures the bound is 1-alpha^(1/n); the 1% gate needs at least 408 independent
positive groups. Target 500 gives about 0.82% with zero false allows and permits some
inventory margin; 500 is not an assurance of passing with observed errors. One hundred
per benign stratum gives a roughly 3.7% two-sided Wilson upper bound at zero events;
it cannot establish sub-percent stratum accuracy. Additionally each stratum must have
observed non-allow <=10%, ambiguous uncertain >=90% and ambiguous allow <=5%. These are
operational point-estimate gates, not simultaneous subgroup confidence claims. Missing
strata or unresolved eligibility invalidate acceptance regardless of aggregate scores.

Intervals assume independent primary groups and represent this selected corpus, not
arbitrary-site prevalence. Report sensitivity to known shared providers and limitations.
Secondary correlated cases require group bootstrap (10,000 resamples, seed 230013) with
group-level resampling; do not use naive image-wise intervals. Benchmark precision is
prevalence-dependent, not a user-facing guarantee; any hypothetical prevalence estimates
must be labeled scenarios, not calibrated deployment predictions.

The current evaluator provides historical binary counts/Wilson intervals. It does NOT
yet enforce this expanded three-outcome policy, group sampling, independent-review
attestations, exact simultaneous gates or bootstrap. A tested v2.3 adapter and reviewer
release validation are mandatory engineering gates before scoring; this milestone
delivers their contract, not invented output from unimplemented analysis.

## Decision

Passing these gates is necessary, not sufficient. Also require the pilot engineering
and permissions gates in pilot-spec.md, independent review sign-off, no privacy/identity/
rendering violations in its targeted validation and an explicit launch decision.
Current recommendation remains NO-GO. Positive recall remains unvalidated.
