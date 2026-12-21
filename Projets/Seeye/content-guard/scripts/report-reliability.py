"""Render retained evidence without dropping unsuccessful rows."""
import json,math,statistics
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'docs'
def read(name):return json.loads((D/name).read_text(encoding='utf-8'))
def stats(values):
 v=sorted(values);return f'{statistics.median(v):.1f}',f'{v[math.ceil(.95*len(v))-1]:.1f}'
def mb(x):return f'{x/1048576:.2f}'
lines=['# Performance and reliability — milestone 2.1 (13 October 2026)','',
'Windows 11 Home, Intel Core i7-1255U, Python 3.14.5 / ONNX Runtime 1.31.0, Rust debug host. Fixed model and owned 96x64 PNG. CPU/memory limits and network/filesystem isolation remain enabled. Cold means a new worker/model session, not flushed OS filesystem caches. All failures are retained; p95 is nearest rank.','',
'## Native starts: source packaging and final implementation','',
'No generated load is the idle arm; ambient applications were not stopped or measured as quiescent. Controlled load: four owned 32 MiB Python processes, 50 ms busy / 50 ms sleep each. Sampler on/off toggles 100 ms process-tree inspection; identical embedded bounded phase timers remain on in both arms. Source and bytecode trials ran successively, not randomized concurrently; final sampler pairs alternate order.','',
'| Implementation | Generated load | Sampler | n | Failures | Native median ms | p95 ms | Full lifecycle median ms | Peak worker RSS MiB | Peak worker commit MiB | Observed orphans |','| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |']
for file,label in [('reliability-baseline.json','Source-import baseline'),('reliability-bytecode-ab.json','Bytecode trial'),('reliability-final-native.json','Final readiness + bytecode')]:
 rows=read(file)['rows']
 for load in [False,True]:
  for obs in [False,True]:
   a=[x for x in rows if x['load']==load and x['instrumented']==obs]
   med,p95=stats([x['result'].get('measured_native_roundtrip_ms',x['elapsed_ms']) for x in a]);life,_=stats([x['elapsed_ms'] for x in a])
   fail=sum(x['result'].get('reason')!='model_content_signal' for x in a);orph=sum(bool(x['cleanup']['live_after_close']) for x in a)
   rss=max(x['result'].get('metrics',{}).get('peak_working_set_bytes',0) for x in a);commit=max(x['result'].get('metrics',{}).get('peak_commit_bytes',0) for x in a)
   lines.append(f'| {label} | {load} | {obs} | {len(a)} | {fail} | {med} | {p95} | {life} | {mb(rss)} | {mb(commit)} | {orph} |')
lines+=['','Native roundtrip excludes the Popen call itself but includes remaining host startup, readiness and image inference. Full lifecycle includes client setup/copy/spawn, observation finalization, host close and cleanup. Neither metric contains browser launch or polling. Worker peaks are OS lifetime values, available with sampler off too. Sampler process-tree snapshots are not required for the worker lifetime peaks.','',
'## Final native stage timings (120 first classifications)','',
'| Stage ms | Median | p95 |','| --- | ---: | ---: |']
rows=read('reliability-final-native.json')['rows']
for key in ['lock_wait_ms','isolation_setup_ms','os_process_create_ms','job_assign_resume_ms','numpy_import_ms','ort_import_ms','pillow_import_ms','checksum_ms','model_load_ms','decoder_init_ms','python_ready_ms','readiness_wait_ms','preprocess_ms','inference_ms','bridge_worker_roundtrip_ms','worker_cpu_ms']:
 values=[r['result']['timings'][key] for r in rows if key in r['result'].get('timings',{})]
 if values:med,p95=stats(values);lines.append(f'| {key} | {med} | {p95} |')
lines+=['','Phase timestamps are bounded startup progress records; python_ready_ms measures heavy initialization, while readiness_wait_ms also includes interpreter bootstrap and IPC after process creation. bridge_worker_roundtrip_ms now measures post-readiness classification only. worker_cpu_ms on a direct first classify includes startup CPU; it is OS user+kernel milliseconds, not percent CPU. These nested timings must not be summed.','',
'## Browser restart matrix — separate from native','',
'Chrome for Testing Stable 155.0.8059.39, four independent 30-cycle cells. Every cycle resumes from privacy pause, retains the five-second grace, prepares the model, obtains the first fixture result, pauses and checks that worker PID no longer exists. A fixture added after pause must not acquire/submit. Remaining initial-page jobs are deliberately cancelled by pause; this is first-result restart latency, not completion of all four images. Playwright observation affects resume-to-observed-result timing; extension component timestamps exclude polling.','',
'| Load | Sampler | n | Failures | Resume incl. grace median/p95 ms | Readiness median/p95 ms | Queue median/p95 ms | Pipeline median/p95 ms | Peak worker RSS/commit MiB | Exit checks passed |','| --- | --- | ---: | ---: | --- | --- | --- | --- | --- | ---: |']
if (D/'reliability-browser-matrix.json').exists():
 matrix=read('reliability-browser-matrix.json')
 for cell in matrix:
  a=read(cell['results'])['rows'];good=[x for x in a if x.get('result',{}).get('metrics')];fail=sum(bool(x['error'] or x['worker_exited'] is not True or x['post_pause_acquisitions'] or x['post_pause_submissions']) for x in a)
  med,p95=stats([x['elapsed_with_5s_grace_ms'] for x in a]);ready='/'.join(stats([x['result']['timings']['readiness_ms'] for x in good]));q='/'.join(stats([x['result']['timings']['queue_ms'] for x in good]));pipe='/'.join(stats([x['result']['timings']['pipeline_ms'] for x in good]));rss=max(x['result']['metrics']['peak_working_set_bytes'] for x in good);commit=max(x['result']['metrics']['peak_commit_bytes'] for x in good)
  lines.append(f"| {cell['load']} | {cell['instrumented']} | {len(a)} | {fail} | {med}/{p95} | {ready} | {q} | {pipe} | {mb(rss)}/{mb(commit)} | {sum(x['worker_exited'] is True for x in a)} |")
 lines+=['','Whole browser-run resource sampling (includes automation, browser, hosts/workers and intentional waits):','', '| Load | Sampler | Wall s | Captured CPU s | Aggregate sampled RSS MiB | Aggregate private MiB |','| --- | --- | ---: | ---: | ---: | ---: |']
 for cell in matrix:
  r=cell['resources'];on=cell['instrumented'];cpu=f"{r['cpu_ms']/1000:.2f}" if on else 'unmeasured';rss=mb(r['peak_sampled_rss_bytes']) if on else 'unmeasured';commit=mb(r['peak_sampled_private_bytes']) if on else 'unmeasured'
  lines.append(f"| {cell['load']} | {on} | {cell['wall_ms']/1000:.2f} | {cpu} | {rss} | {commit} |")
lines+=['','The initial runner encoded absent off-arm process-tree values as zero; these mean unmeasured, not zero consumption (future runner output uses null). Individual worker peaks and per-cycle worker exit checks remain available in both arms. Aggregate RSS double-counts shared pages, sampling can miss brief processes, observer CPU is excluded but its overhead affects the run. Native and browser cohorts are separate; do not compare medians as simultaneous workloads.','',
'## Failures, cleanup and attribution','',
'The old 30-second resource-instrumented failure did not reproduce in the baseline native cohort. Its exact trigger remains unproven. Provisioning source-only imports was a verified avoidable startup cost; bytecode trials and final runs support the fix. Batch order, filesystem caching, ambient load and lack of original per-stage traces prevent assigning the historical stall to one cause. No timeout was increased. Historical evidence is preserved under archive-milestone2/ and resource-run-failure.md.','',
'One restart-harness smoke attempt failed before producing a sample due to its async polling/index assumption. Explicit bounded polling fixed the harness; the two-cycle smoke passed. This failure is reported separately, not silently counted as a classifier success or discarded latency outlier. Matrix files retain every subsequent attempt.','',
'Injected readiness stall: 30 s deadline, final stage model_load, confirmed terminated process, then successful replacement. Injected warm stall: 2 s deadline and confirmed termination; crash/restart and native-host death are separately tested. Privacy race checks assert no image acquisition while starting and zero post-pause acquisition/submission or accepted stale results. These are finite observed outcomes, not a formal scheduler proof.','',
'Windows job user-mode CPU lifetime budget is 30 s. The 20% system scheduling cap is separate and is not a wall deadline. OS CPU-budget enforcement is sampled and can overshoot; diagnostics report user+kernel CPU, whereas the budget counts user CPU only. The stress-probe numbers below show what was observed, not a guaranteed overshoot bound. Independent bridge wall deadlines and job termination bound unresponsive readiness/inference; kill waits are bounded and termination state is checked.','']
for r in read('isolation-results.json'):
 if r['mode'] in ['cpu','sleep']:lines.append(f"- {r['mode']} probe: wall {r['elapsed_ms']:.1f} ms, combined CPU {r['metrics']['cpu_ms']:.1f} ms, exit {r['metrics']['exit_code']}, wall_timeout={r['wall_timeout']}.")
lines+=['','Exact reproduction: reproduce-2.1.md. Model accuracy remains unvalidated; acquisition blocker and heldout protocol: evaluation-readiness.md. No throughput, all-hardware SLA, first-frame exposure, arbitrary-site or accuracy claim.']
(D/'performance-2.1.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print('Wrote performance-2.1.md')
