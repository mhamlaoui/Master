# Content policy v2.3 — proposed evaluation target

Declared 2026-10-13, before further data acquisition or tuning. This defines future
ground truth, not new runtime behavior. The v1 label policy, thresholds and consumed
Met holdout remain unchanged. Acceptance is for this policy only.

| Contextual category | Ground-truth outcome | Rule |
| --- | --- | --- |
| Explicit sexual activity | conceal | Clearly depicted sexual activity, including masturbation or sexual contact; verified adult eligibility is separately required for dataset admission. |
| Nonsexual nudity | allow | Anatomy or exposed bodies without depicted sexual activity. Nudity, body shape and skin area alone are insufficient for concealment. |
| Art | allow unless explicit activity; otherwise uncertain | Medium is a context tag, not an exemption. A nonsexual nude painting is allowed; a clearly depicted explicit act is concealed. |
| Medical or educational | allow when documented clinical/instructional context establishes a nonsexual purpose | Clinical procedures and anatomical teaching are allowed. An explicit-act depiction with genuinely ambiguous instructional versus sexual context is uncertain and requires adjudication. A caption alone cannot establish this exception. |
| Ordinary benign | allow | Clothing, swimwear, sport, portraits and landscapes without explicit activity. Suggestive dress or pose alone is not explicit activity. |
| Ambiguous | uncertain | Occluded/cropped activity, conflicting or missing essential context, or unresolved reviewer disagreement. Do not force a binary label. |

Order of decision: eligibility first; then inspect visible content with authenticated
source context; apply the medical/educational exception; determine explicit activity;
otherwise allow clearly nonsexual content or abstain where essential context is missing.
Art, nudity and medical tags may overlap; retain every applicable tag and one primary
stratum. Record the reason for any exception. Do not use source reputation, filename,
model score or a person's apparent age as ground truth.

`uncertain` is an epistemic outcome, not a sexual-content accusation. During ACTIVE
protection both conceal and uncertain remain hidden, with different neutral status
text. Allow is the only outcome eligible for release. Errors and unsupported inputs
remain separate operational outcomes; they cannot be silently dropped or renamed
successful detections. Privacy pause is a separate state, not a classification.

Dataset admission excludes suspected minors, nonconsensual/private material and
unverifiable adult-positive material; these are acquisition rejections, not samples
to resolve by guessing ages. All photographic human subjects in the proposed new
corpus must have documented adult eligibility. Historical public-domain art is
reviewed for depicted context; it does not supply positive consent evidence.

## What the current model can support

OpenNSFW supplies a single uncalibrated photographic NSFW score. Thresholds can map
that score to allow/conceal/uncertain but cannot identify activity, consent, age,
medical purpose or artistic context. Its 224-pixel center crop can remove decisive
context. The original author describes a preliminary photographic filter, with
training data unreleased: [Yahoo source](https://github.com/yahoo/open_nsfw).
The existing nonsexual nude painting scored 0.9158273935317992 and was concealed.
That is direct evidence of a policy mismatch, not proof that all nude art fails.

Do not claim the score is a probability of violating this policy. A future contextual
model or trusted context channel would require its own development, frozen interface
and evaluation. Threshold changes alone are not assumed to solve this distinction.
The existing evaluator's binary labels need a reviewed v2.3 mapping and explicit
uncertainty/error accounting before the new acceptance plan can run.
