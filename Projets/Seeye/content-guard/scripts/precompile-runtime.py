"""Precompile trusted, read-only runtime at provisioning time, never inside sandbox."""
import compileall,importlib._bootstrap_external,marshal,py_compile,sys,zipfile
from pathlib import Path

def precompile(runtime):
 runtime=Path(runtime)
 archive=runtime/'python314.zip'
 with zipfile.ZipFile(archive) as z: sources={n:z.read(n) for n in z.namelist()}
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_STORED) as z:
  for name,data in sources.items():
   if name.endswith('.py'):
    code=compile(data,name,'exec',dont_inherit=True)
    z.writestr(name+'c',importlib._bootstrap_external._code_to_timestamp_pyc(code,0,0))
   else:z.writestr(name,data)
 assert compileall.compile_dir(runtime/'Lib/site-packages',quiet=2,workers=1,invalidation_mode=py_compile.PycInvalidationMode.CHECKED_HASH)
if __name__=='__main__':precompile(sys.argv[1])
