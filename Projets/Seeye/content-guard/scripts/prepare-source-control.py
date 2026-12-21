"""Create a source-import control runtime for a future paired packaging experiment.

Only a new, dedicated project path is allowed. It never changes production runtime.
"""
from pathlib import Path
import shutil,sys,zipfile
ROOT=Path(__file__).resolve().parents[1]
target=(ROOT/'work/runtime-source-control').resolve()
if target.exists():raise SystemExit('Control runtime already exists; choose a fresh experiment rather than overwrite evidence')
shutil.copytree(ROOT/'work/isolated-runtime',target)
for p in target.rglob('*.pyc'):
 if not p.resolve().is_relative_to(target):raise RuntimeError('Path escape')
 p.unlink()
base=Path(sys.base_prefix)/'Lib'
with zipfile.ZipFile(target/'python314.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in base.rglob('*.py'):
  rel=p.relative_to(base)
  if any(s in {'site-packages','test','tests','idlelib','tkinter','turtledemo','__pycache__'} for s in rel.parts):continue
  z.write(p,rel.as_posix())
import subprocess
sid=subprocess.check_output([str(ROOT/'target/debug/sandbox-run.exe'),'--prepare'],text=True).strip()
subprocess.run(['icacls',str(target),'/grant:r',f'*{sid}:(OI)(CI)(RX)','/T','/Q'],check=True,stdout=subprocess.DEVNULL)
print(target)
