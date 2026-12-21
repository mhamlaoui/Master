"""Build a read-only project-local Python runtime; never change ACLs on system Python."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
RUNTIME = ROOT / "work" / "isolated-runtime"
REV = "1cbe63c555cb147fb04668e2568517c9bd2379e2"
BASE = f"https://raw.githubusercontent.com/gawryco/opennsfw-onnx/{REV}/"
SHA = "864bb37bf8863564b87eb330ab8c785a79a773f4e7c43cb96db52ed8611305fa"

def main():
    if sys.version_info[:2] != (3,14):
        raise RuntimeError("Use the locked Python 3.14 project environment")
    RUNTIME.mkdir(parents=True, exist_ok=True)
    base = Path(sys.base_prefix)
    for pattern in ["python.exe", "python3.dll", "python314.dll", "vcruntime*.dll", "LICENSE.txt"]:
        for f in base.glob(pattern): shutil.copy2(f,RUNTIME/f.name)
    shutil.copytree(base/"DLLs",RUNTIME/"DLLs",dirs_exist_ok=True)
    with zipfile.ZipFile(RUNTIME/"python314.zip","w",zipfile.ZIP_DEFLATED) as archive:
        for f in (base/"Lib").rglob("*.py"):
            rel=f.relative_to(base/"Lib")
            if any(p in {"site-packages","test","tests","idlelib","tkinter","turtledemo","__pycache__"} for p in rel.parts): continue
            archive.write(f,rel.as_posix())
    site = Path(sys.prefix)/"Lib/site-packages"
    prefixes=("PIL","pillow","numpy","onnxruntime","google","protobuf","flatbuffers","packaging")
    for f in site.iterdir():
        if not f.name.startswith(prefixes): continue
        dst=RUNTIME/"Lib/site-packages"/f.name
        if f.is_dir(): shutil.copytree(f,dst,dirs_exist_ok=True,ignore=shutil.ignore_patterns("__pycache__","tests"))
        else: dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(f,dst)
    (RUNTIME/"python314._pth").write_text("python314.zip\n.\nDLLs\nLib/site-packages\n",encoding="utf-8")
    for f in (ROOT/"ml/worker").glob("*.py"):
        if not f.name.startswith("test_"): shutil.copy2(f,RUNTIME/f.name)
    model=RUNTIME/"open-nsfw.onnx"
    if not model.exists(): urllib.request.urlretrieve(BASE+"src/opennsfw_onnx/open-nsfw.onnx",model)
    with model.open("rb") as stream:
        if hashlib.file_digest(stream,"sha256").hexdigest()!=SHA: raise RuntimeError("Model checksum mismatch")
    notices=ROOT/"docs/third-party";notices.mkdir(parents=True,exist_ok=True)
    for name,path in {"open-nsfw-BSD-2-Clause.txt":"THIRD_PARTY_LICENSES/open_nsfw-BSD-2-Clause.txt","preprocessing-MIT.txt":"THIRD_PARTY_LICENSES/opennsfw-standalone-MIT.txt","opennsfw-onnx-Apache-2.0.txt":"LICENSE","opennsfw-NOTICE.txt":"NOTICE"}.items():
        urllib.request.urlretrieve(BASE+path,notices/name)
    import runpy
    runpy.run_path(str(ROOT/"scripts/precompile-runtime.py"))["precompile"](RUNTIME)
    sid=subprocess.check_output([str(ROOT/"target/debug/sandbox-run.exe"),"--prepare"],text=True).strip()
    # The only ACL grant is RX for this application's package SID on this runtime tree.
    subprocess.run(["icacls",str(RUNTIME),"/grant:r",f"*{sid}:(OI)(CI)(RX)","/T","/Q"],check=True,stdout=subprocess.DEVNULL)
    manifest={"python":sys.version,"runtime":str(RUNTIME),"model_revision":REV,"model_sha256":SHA,"model_bytes":model.stat().st_size,"package_sid":sid}
    (ROOT/"work/runtime-manifest.json").write_text(json.dumps(manifest,indent=2),encoding="utf-8")
    print(json.dumps(manifest,indent=2))

if __name__=="__main__":main()
