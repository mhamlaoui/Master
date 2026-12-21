# Independent contextual labeling workflow

Status: prepared; no independent human labels collected. Historical assistant review
is not converted into human ground truth. Use content-policy.md v2.3 and retain the
original v1 records. Never show scores, thresholds, predictions or the other reviewer's
answers to first-pass reviewers. A model may not fill, adjudicate or certify these forms.

1. A custodian verifies rights and eligibility separately, assigns opaque image IDs,
   provides the original image and authenticated minimal context (work/title/date,
   clinical or instructional provenance where relevant). Filenames and site category
   are not labels. Exclude unverified adult eligibility before review. Labelers need
   evidence references, not identity documents or identifying medical records.
2. Two distinct trained adult humans independently review every image, including benign
   and ambiguous examples. Use 50 separate development groups for a calibration exercise;
   these may not enter the final test. Discuss the policy, revise it if necessary, then
   version/freeze it before production labels. Report revisions, never overwrite history.
3. Inspect context and the complete image, then record visible activity, all category
   tags, primary stratum, proposed allow/conceal/uncertain, rationale and uncertainty.
   Review the model crop separately only after the contextual label is committed; record
   crop/context loss as a challenge tag, not a reason to change truth to match the model.
   Do not infer intent, consent, age, gender or ethnicity from appearance.
4. The custodian pairs reviews. Any outcome disagreement, eligibility concern or material
   contextual disagreement goes to a third human, blind to model results. Preserve both
   originals. Adjudicator records the governing rule, evidence and final outcome. Missing
   essential context or unresolved disagreement remains ambiguous/uncertain; never use a
   majority of model calls. Eligibility failures are rejected with counts and reasons.
5. Report raw agreement, per-category disagreement, outcome confusion and Cohen's kappa
   with its prevalence limitations. Record reviewer IDs/training/policy version and dates.
   These describe label reliability, not classifier performance. No required agreement
   percentage may be used to discard hard examples after seeing predictions.
6. Custodian locks labels, assigns related groups and commits splits without revealing
   test labels to threshold developers. Test evaluator receives a locked candidate once.
   Context, image and label hashes bind the release; retain correction audit records.

Templates in this directory are header-only CSVs, intentionally containing no invented
reviewers or completed labels. Empty fields cannot certify readiness. `independent_human`
and `model_blind` require explicit true attestations by the actual reviewer. Outcome
enum is allow/conceal/uncertain; visible_activity is yes/no/unclear; eligibility comes
from the custodian's evidence register. Confidence is the reviewer's low/medium/high
judgment, not a model probability. Reasons should be concise and non-identifying.

Remaining human work: appoint/train reviewers; confirm scoped rights/age/consent;
collect two reviews per image; adjudicate; inspect related-image groups; approve and
seal the split/label inventory. None of these can be satisfied by the existing runner's
syntactically valid metadata or an assistant's visual opinion.
