# Milestone 2.3 — readiness completed, live-site NO-GO retained

Completed: final rendering-evidence accounting, policy v2.3, source-based data-option
review and acquisition plan, independent human labeling workflow/templates, a predeclared
evaluation/acceptance plan with a local hash lock, and one disabled bounded pilot design.
A reproducible audit checks historical evidence and runtime-source preservation.
No new data, model tuning, media capture, browser run or live-site permission was added.

The final existing rendering attempt covered 40 cases: 38 ACTIVE and two intentionally
visible pause controls. No exposure was observed in 2,222 sampled ACTIVE frames; the
maximum inter-frame gap was 92.086 ms. This is not a zero-exposure guarantee. All five
attempts, including pre-fix failures and aborted attempts, remain accounted for in
[first-frame-summary.md](first-frame-summary.md).

The current score cannot distinguish the new policy's contextual categories reliably.
Historical evaluation remains 1/8 benign false blocks (the sole nude painting), with
zero positive samples; **positive recall unvalidated**. Existing scores/thresholds and
the consumed holdout were not relabeled or retuned. Future development and final test
must use separate groups and independent human labels.

Read [data options](data-options.md), [labeling workflow](../../evaluation/milestone2.3/labeling-workflow.md),
[policy](../../evaluation/milestone2.3/content-policy.md),
[evaluation plan](../../evaluation/milestone2.3/evaluation-plan.md),
[pilot specification](pilot-spec.md), [coverage](coverage.md) and [commands](reproduce.md).

External inputs still needed: owner policy approval; a rights-cleared adult-positive
provider with verified age-at-capture and scoped consent; broader benign material;
two adult human labelers, adjudicator and rights custodian; a named cooperative gallery
owner and written acquisition/use permissions. The reviewed sources do not yet establish
an admissible positive corpus. No inquiries were sent and no agreements were accepted.

Engineering still required before a pilot: the v2.3 evaluation adapter and reviewed
release checks, same-byte acquisition/display, identity invalidation, cooperative
placeholders, proposed pilot pause semantics, and targeted rendered/privacy/isolation
validation. These are specified, not implemented or silently enabled.

Reconsider NO-GO only when the untouched test passes all predeclared accuracy/abstention
gates and difficult strata, rights and independent labels are complete, the named pilot
passes its acquisition/identity/rendering/privacy checks, the actual browser and worker
isolation are verified, and the owner explicitly authorizes a time-limited launch.
Any missing gate retains NO-GO. The deterministic mock and real local demo are preserved.
