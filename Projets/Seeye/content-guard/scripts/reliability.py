"""Bounded A/B cold/restart experiment; owned fixtures, no URLs or image logging."""
import argparse,base64,ctypes,importlib.util,json,os,subprocess,threading,time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def module(name,file):
 s=importlib.util.spec_from_file_location(name,ROOT/'scripts'/file);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
bridge=module('bridge','measure-real.py');monitor=module('monitor','measure-browser.py')
class Observer:
 def __init__(self,pid,enabled):
  self.known={pid};self.handles={};self.peak_rss=0;self.peak_private=0;self.samples=0;self.stop=threading.Event();self.thread=None
  if enabled:self.thread=threading.Thread(target=self.loop);self.thread.start()
 def sample(self):
  entries=monitor.snapshot()
  for _ in range(8):
   old=len(self.known);self.known.update(pid for pid,parent,_ in entries if parent in self.known)
   if old==len(self.known):break
  for pid,_,_ in entries:
   if pid in self.known and pid not in self.handles:
    h=monitor.k.OpenProcess(0x410,False,pid)
    if h:self.handles[pid]=h
  rss=private=0
  for h in self.handles.values():
   mem=monitor.Memory();mem.cb=ctypes.sizeof(mem)
   if monitor.p.GetProcessMemoryInfo(h,ctypes.byref(mem),mem.cb):rss+=mem.rss;private+=mem.private
  self.peak_rss=max(self.peak_rss,rss);self.peak_private=max(self.peak_private,private);self.samples+=1
 def loop(self):
  while not self.stop.is_set():self.sample();self.stop.wait(.1)
 def finish_before_close(self):
  self.stop.set()
  if self.thread:self.thread.join(timeout=3)
  self.sample()
 def cleanup(self):
  live=[];cpu=0
  for pid,h in self.handles.items():
   code=monitor.w.DWORD();monitor.k.GetExitCodeProcess(h,ctypes.byref(code))
   if code.value==259:live.append(pid)
   cpu+=monitor.cpu(h);monitor.k.CloseHandle(h)
  return {'live_after_close':live,'cpu_ms':cpu,'peak_sampled_rss_bytes':self.peak_rss,'peak_sampled_private_bytes':self.peak_private,'samples':self.samples}

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--count',type=int,default=30);parser.add_argument('--runtime',type=Path,default=ROOT/'work/isolated-runtime');parser.add_argument('--output',default='reliability.json');args=parser.parse_args()
 image=base64.b64encode((ROOT/'tests/fixtures/images/allow.png').read_bytes()).decode();rows=[]
 output=ROOT/'docs'/args.output
 for load in [False,True]:
  loads=[]
  try:
   if load:
    for _ in range(4):loads.append(subprocess.Popen([str(ROOT/'.venv/Scripts/python.exe'),'-c','import time\nend=time.monotonic()+1800\na=bytearray(32*1024*1024)\nwhile time.monotonic()<end:\n t=time.monotonic()+.05\n while time.monotonic()<t: pass\n time.sleep(.05)'],creationflags=0x08000000))
   for index in range(args.count):
    for enabled in ([False,True] if index%2==0 else [True,False]):
     start=time.perf_counter();client=bridge.Client(args.runtime);observer=Observer(client.process.pid,enabled);result={}
     try:result=client.classify(image)
     except Exception as e:result={'status':'harness_error','reason':type(e).__name__}
     finally:
      observer.finish_before_close();client.close();cleanup=observer.cleanup()
     row={'index':index,'load':load,'instrumented':enabled,'elapsed_ms':(time.perf_counter()-start)*1000,'result':result,'cleanup':cleanup};rows.append(row)
     output.write_text(json.dumps({'condition':'4 owned 32MiB CPU workers, 50ms busy/50ms sleep each; idle means no generated load, ambient apps unchanged','rows':rows},indent=2),encoding='utf-8')
     print(json.dumps({'n':len(rows),'load':load,'instrumented':enabled,'ms':round(row['elapsed_ms']),'reason':result.get('reason'),'orphans':len(cleanup['live_after_close'])}),flush=True)
  finally:
   for process in loads:process.terminate()
   for process in loads:process.wait(timeout=5)
if __name__=='__main__':main()
