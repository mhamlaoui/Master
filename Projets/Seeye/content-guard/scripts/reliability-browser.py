"""Four equivalent browser restart cells; real fixture-only browser and owned load."""
import importlib.util,json,subprocess,sys,time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
s=importlib.util.spec_from_file_location('reliability',ROOT/'scripts/reliability.py');r=importlib.util.module_from_spec(s);s.loader.exec_module(r)
rows=[]
for load in [False,True]:
 loads=[]
 try:
  if load:
   for _ in range(4):loads.append(subprocess.Popen([sys.executable,'-c','import time\nend=time.monotonic()+1200\na=bytearray(32*1024*1024)\nwhile time.monotonic()<end:\n t=time.monotonic()+.05\n while time.monotonic()<t: pass\n time.sleep(.05)'],creationflags=0x08000000))
  for enabled in [False,True]:
   output=f'browser-restarts-{int(load)}-{int(enabled)}.json';start=time.perf_counter()
   proc=subprocess.Popen(['node','scripts/browser-restarts.mjs','30',output],cwd=ROOT)
   observer=r.Observer(proc.pid,enabled);proc.wait();observer.finish_before_close();metrics=observer.cleanup()
   if not enabled:
    for key in ['cpu_ms','peak_sampled_rss_bytes','peak_sampled_private_bytes']:metrics[key]=None
   metrics['process_tree_cleanup_observed']=enabled
   rows.append({'load':load,'instrumented':enabled,'exit_code':proc.returncode,'wall_ms':(time.perf_counter()-start)*1000,'resources':metrics,'results':output})
   (ROOT/'docs/reliability-browser-matrix.json').write_text(json.dumps(rows,indent=2))
 finally:
  for p in loads:p.terminate()
  for p in loads:p.wait(timeout=5)
