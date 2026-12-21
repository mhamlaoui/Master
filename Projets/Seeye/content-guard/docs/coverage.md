# Current coverage: milestone 2.4

[Implemented pipeline and current evidence](milestone2.4/coverage.md).
[Executable release result](milestone2.4/release-result.json): seven passed, one failed,
six blocked. Earlier matrices below remain historical records.

---

# Current coverage: milestone 2.3

See the [2.3 coverage matrix](milestone2.3/coverage.md) and [precise pilot gates](milestone2.3/pilot-spec.md).
The source-preservation audit and plan lock add readiness evidence, not new behavioral or accuracy results.
The previous matrix below remains the milestone 2.2 implementation record. Live-site **NO-GO** remains.

---

# Milestone 2.2 coverage matrix

| Requirement | Evidence | Remaining boundary |
| --- | --- | --- |
| Manifest/schema/provenance | evaluation/manifest.schema.json; scripts/evaluate.py; 14 evaluation tests | Mechanical checks do not establish truth of rights or consent documents |
| Related-image split separation | Artist/work/source/hash groups, dHash cross-split check, frozen manifest | Semantic crops need manual review; model training overlap unknown |
| Licensed benign evaluation | 15 Met CC0 artworks, 7 tuning / 8 held-out, exact replay | Single assistant review; narrow convenience sample |
| Difficult benign | One nonsexual nude painting, false blocked | Other difficult strata absent; no category generalization |
| Positive accuracy and tuning | Fitter requires positives/independent review; frozen historical policy | Adult-positive data and independent labels missing; recall undefined |
| Error/abstention accounting | Counts, Wilson intervals, total and decided denominators | Intervals descriptive, not independent population estimates |
| Browser sandbox | Headed/headless Lockdown/Untrusted renderer diagnostics | Broker/network service not sandboxed; separate from worker AppContainer |
| Pixel-level exposure | Initial/cached/lazy/src/srcset/replacement/scroll/navigation; idle and renderer load; before/after frames | Sampled compositor evidence, not every display refresh or arbitrary pages |
| Privacy state startup/cancellation | Unknown state stays concealed; cancelled jobs cannot reveal; five deterministic checks | Confirmed pause and resume grace intentionally reveal images |
| Privacy/worker regression | Original 12 browser checks, six real groups, 22 worker/native Python checks | Same-user process tampering remains outside scope |
| Native/OS controls | AppContainer/job probes, timeout/crash/recovery and host-death checks | Standard AppContainer shared OS/profile access; CPU budget is coarse |
| Queues/correlation | Existing bounded queue, source generation and privacy epoch checks preserved | Visible-only FIFO, one active + 16 queued; 256 tracked elements |
| Representative input timing | 3 cold + 30 warm native; 30 browser warm; separate stage timings | Small local sample; no throughput/population claim |
| Fixture acquisition | PNG/JPEG, exact local origin and explicit filenames; 3 licensed performance JPEGs added | Same-URL mutable bytes, CSS, canvas, video, SVG/data/blob, PDF, iframes unsupported |
| Live-site pilot | NO-GO | Need approved corpus/labels and pilot-specific acquisition/rendering review |
| Screen monitoring/guardian/system enforcement | Not implemented | CDP test-tab evidence is laboratory tooling only |

Current reports: evaluation-results.md, browser-sandbox.md, first-frame-exposure.md,
performance-2.2.md and reproduce-2.2.md. Historical tables below are retained; this table
supersedes their current-status statements. Milestone 2.1 documents were archived intact.

---

# Milestone 2.1 coverage changes

| Area | Current evidence / boundary |
| --- | --- |
| Real worker readiness | Explicit phase/ready protocol; 30 s readiness and independent 2 s request wall limits |
| Import startup | Provisioned bytecode; controlled packaging comparison; original stall not conclusively reproduced |
| Cold restart reliability | 120 native starts, 30 per load/sampler cell; raw reliability-final-native.json |
| Browser restart reliability | 120 cycles, 30 per cell; zero failures/orphans; see reliability-browser-matrix.json |
| Timeout cleanup | Readiness stall + warm stall tests assert terminated process, then recovery; host-death job test |
| UI and scheduling | Starting/pending/paused/unavailable, acquisition waits for readiness; visible-only FIFO, obsolete cancellation |
| Browser | Stable Chrome for Testing 155.0.8059.39; original 12 and real 6 groups pass |
| Permissions | Loopback-only manifest; runtime exact origin/port/path validation unchanged |
| Evaluation readiness | Candidate institutional benign sources and explicit acquisition blocker; no accuracy validation |

Detailed milestone-2.1.md and current performance evidence supersede old rows below where changed.

---

# Coverage matrix — milestone 2

| Capability | Evidence/status | Boundary |
| --- | --- | --- |
| Rust domain rules | 4 policy tests | IDNA, label boundaries, allow precedence; weak URL signal never blocks alone |
| Browser domain rules | Mock browser checks | Fixture DNR domains only; still active during privacy pause |
| PNG/JPEG acquisition | Both browser suites | Exact local allowlist, 256 KiB encoded / 16 MP decoded; no arbitrary URL at native boundary |
| Real local model | Native and real browser tests | Pinned OpenNSFW ONNX; uncalibrated thresholds, accuracy unvalidated |
| Deterministic mock | Original tests preserved | Color simulation is explicitly labeled; unsandboxed test mode |
| Worker OS isolation | 5 OS probe tests | Standard AppContainer, no capabilities, runtime RX, job and child mitigation; see isolation.md |
| Memory limit | OS allocation probe | 512 MiB private commit in real mode; probe at 128 MiB, not RSS cap |
| Time/CPU limits | Timeout/recovery and CPU probe | 30 s cold / 2 s warm wall; 30 CPU-s worker lifetime, coarse enforcement; 20% system CPU cap |
| Crash recovery | Native + actual browser | Worker failure returns error; subsequent request recreates worker |
| Host death / cancellation | Native tests | Kill-on-close; disconnect kills worker; named session mutex prevents overlap |
| Queue / dynamic images | Browser tests | 1 active + 16 metadata jobs; 256 tracked elements; no persistent content cache |
| Privacy / stale results | Mock and real browser tests | Default paused; 5 s resume grace; 3 cold pause races; private fixture excluded |
| Measurements | real-benchmark.json, real-browser-results.json | Native cold/warm, worker CPU/peaks, queue/acquisition/pipeline; small local sample |
| Accuracy evaluation | Explicitly unvalidated | No suitable licensed evaluation corpus provisioned; no FP/miss estimates |
| Maintained browser | Incomplete for live pilot | Old lab Chromium 141 must be replaced before live websites |
| Video, animation, CSS backgrounds, canvas, PDF, iframes | Unsupported | No coverage claims |
| Screen/camera/call monitoring | Absent | No capture adapters |
| Guardian notifications / system enforcement | Absent | No messages, service, DNS or firewall modifications |

Browser/native frame cap is 360,000 bytes; real-worker response cap is 8,192 bytes.
The extension real-mode IPC deadline is 35 s and overall job deadline 40 s; mock stays
3 s / 5 s. OS limits constrain the worker, not the browser/native host. Queue benchmarks
are fixture load measurements, not adversarial throughput or production capacity proof.
