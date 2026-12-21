# Performance status for milestone 2.3

No inference, scheduling, runtime or browser lifecycle change was made. Therefore no
new latency, CPU, memory or reliability result is claimed and the unchanged large
restart matrices were not repeated. `docs/performance-2.2.md` and its raw measurements
are preserved by hash, alongside earlier historical evidence.

The existing 2.2 representative-size measurements comprise three native cold starts,
30 warm native requests and 30 warm browser requests; they remain separate measurements,
not a combined population estimate. Read that report for actual timings, stage definitions
and limits. The old simulated ten-sample p95 is not a classifier performance gate.

Future pilot implementation changes acquisition and display. Measure its native model
stages separately from fetch/queue/browser/render stages, with sizes, cache state and
failures recorded. Run targeted deadline, cancellation, identity and privacy tests; a
changed worker lifecycle/runtime would justify repeating the relevant restart matrix.
