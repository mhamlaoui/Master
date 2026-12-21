# Milestone 2.3 threat-model addendum

No runtime trust boundary or privilege changed. Preserve the existing browser and
worker isolation findings, limitations and raw evidence. The proposed gallery boundary
is conditional on cooperative owner code and is not delivered protection today.

New evaluation risks: repository license badges misapplied to media; undocumented
adult consent; private or clinical context disclosed to reviewers; related-image split
leakage; assistant/model labels treated as independent truth; consumed holdout retuned;
abstention hiding misses; subgroup failures hidden by aggregate averages. Controls are
the rights register, independent blind reviews, group-level split lock, preserved old
holdout, full outcome matrix and three simultaneous acceptance gates. They require
actual human evidence; a validated manifest does not prove its statements.

Pilot design risks: URL content replacement between classification and display,
stale responses after navigation/pause, hostile page mutation, scope/credential leakage,
unsupported media mistaken for protected content, early display before content-script
execution. Proposed controls bind exact bytes to generation/epoch/model/policy and use
inert owner-supplied placeholders. Any second URL fetch loses that identity guarantee.
These controls remain implementation blockers. Their tests cannot prove no physical
display exposure in all timings, and worker/browser sandboxing does not solve them.

Privacy: future gallery pause clears placeholders and worker data, unlike the existing
fixture's intentional visible pause. No surveillance features are introduced. Consent
evidence resides with a custodian; no identity-document copies in source control. A
retention deadline requires operational enforcement, including backups. Neither current
nor proposed buffer release implies forensic RAM erasure. Same-user tampering and a
malicious page owner are outside the proposed bounded pilot guarantees.
