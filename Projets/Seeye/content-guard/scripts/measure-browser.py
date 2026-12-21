"""Sample Windows process-tree resources during the actual real-browser suite.

Includes browser, Node automation/fixture server, native host and worker. Aggregate
RSS double-counts shared pages; sampling may miss very short-lived descendants.
No image/URL/process command line is collected.
"""
import ctypes as c
from ctypes import wintypes as w
import json
from pathlib import Path
import subprocess
import time

ROOT=Path(__file__).resolve().parents[1]
k=c.WinDLL('kernel32',use_last_error=True)
p=c.WinDLL('psapi',use_last_error=True)
SIZE=c.c_size_t
class Entry(c.Structure):
 _fields_=[('size',w.DWORD),('usage',w.DWORD),('pid',w.DWORD),('heap',SIZE),('module',w.DWORD),('threads',w.DWORD),('parent',w.DWORD),('priority',w.LONG),('flags',w.DWORD),('exe',w.WCHAR*260)]
class Memory(c.Structure):
 _fields_=[('cb',w.DWORD),('faults',w.DWORD),('peak_rss',SIZE),('rss',SIZE),('peak_pool',SIZE),('pool',SIZE),('peak_nonpool',SIZE),('nonpool',SIZE),('commit',SIZE),('peak_commit',SIZE),('private',SIZE)]
k.CreateToolhelp32Snapshot.argtypes=[w.DWORD,w.DWORD];k.CreateToolhelp32Snapshot.restype=w.HANDLE
k.Process32FirstW.argtypes=[w.HANDLE,c.POINTER(Entry)]
k.Process32NextW.argtypes=[w.HANDLE,c.POINTER(Entry)]
k.OpenProcess.argtypes=[w.DWORD,w.BOOL,w.DWORD];k.OpenProcess.restype=w.HANDLE
k.CloseHandle.argtypes=[w.HANDLE]
k.GetProcessTimes.argtypes=[w.HANDLE,*([c.POINTER(w.FILETIME)]*4)]
k.GetExitCodeProcess.argtypes=[w.HANDLE,c.POINTER(w.DWORD)]
p.GetProcessMemoryInfo.argtypes=[w.HANDLE,c.POINTER(Memory),w.DWORD]

def snapshot():
 handle=k.CreateToolhelp32Snapshot(2,0);entry=Entry();entry.size=c.sizeof(entry);rows=[]
 try:
  ok=k.Process32FirstW(handle,c.byref(entry))
  while ok:
   rows.append((entry.pid,entry.parent,entry.exe));ok=k.Process32NextW(handle,c.byref(entry))
 finally:k.CloseHandle(handle)
 return rows

def cpu(handle):
 ts=[w.FILETIME() for _ in range(4)]
 if not k.GetProcessTimes(handle,*(c.byref(t) for t in ts)):return 0
 return sum((t.dwHighDateTime<<32)+t.dwLowDateTime for t in ts[2:])/10000

def main():
 start=time.perf_counter();run=subprocess.Popen(['node','tests/integration/browser-real.mjs'],cwd=ROOT)
 known={run.pid};handles={};rows={};samples=[];missed=set()
 try:
  while True:
   entries=snapshot()
   for _ in range(8):
    old=len(known);known.update(pid for pid,parent,_ in entries if parent in known)
    if len(known)==old:break
   for pid,_,name in entries:
    if pid in known and pid not in handles:
     h=k.OpenProcess(0x410,False,pid)
     if h:handles[pid]=h;rows[pid]={'name':name,'cpu_ms':0,'peak_rss_bytes':0,'peak_commit_bytes':0}
     else:missed.add(pid)
   rss=commit=0;live=0
   for pid,h in handles.items():
    row=rows[pid];row['cpu_ms']=cpu(h);code=w.DWORD()
    if not k.GetExitCodeProcess(h,c.byref(code)) or code.value!=259:continue
    mem=Memory();mem.cb=c.sizeof(mem)
    if p.GetProcessMemoryInfo(h,c.byref(mem),mem.cb):
     rss+=mem.rss;commit+=mem.private;live+=1
     row['peak_rss_bytes']=max(row['peak_rss_bytes'],mem.peak_rss)
     row['peak_commit_bytes']=max(row['peak_commit_bytes'],mem.peak_commit)
   samples.append({'elapsed_ms':(time.perf_counter()-start)*1000,'live_processes':live,'aggregate_rss_bytes':rss,'aggregate_private_bytes':commit})
   if run.poll() is not None:break
   time.sleep(.1)
  report={'exit_code':run.returncode,'wall_ms':(time.perf_counter()-start)*1000,'sampling_interval_target_ms':100,'scope':'Node suite + fixture server + browser + native hosts + inference workers; includes automation and intentional waits','limitation':'May miss short-lived descendants; RSS double-counts shared pages; not steady-state idle CPU. OS totals per retained process handle.','total_cpu_ms':sum(r['cpu_ms'] for r in rows.values()),'peak_aggregate_rss_bytes':max(r['aggregate_rss_bytes'] for r in samples),'peak_aggregate_private_bytes':max(r['aggregate_private_bytes'] for r in samples),'processes':list(rows.values()),'unreadable_process_count':len(missed),'samples':samples}
  (ROOT/'docs/real-browser-resources.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
  print(json.dumps({a:b for a,b in report.items() if a not in ('samples','processes')},indent=2))
  raise SystemExit(run.returncode)
 finally:
  for h in handles.values():k.CloseHandle(h)

if __name__=='__main__':main()
