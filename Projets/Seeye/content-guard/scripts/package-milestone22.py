import json,hashlib,shutil,zipfile
from pathlib import Path
ROOT=Path.cwd();OUT=Path(r'C:\Users\ilias\Documents\Codex\2026-10-12\go-a\outputs\milestone-2.2');OUT.mkdir(parents=True,exist_ok=True)
reports=['milestone-2.2.md','progress.md','coverage.md','threat-model.md','model-choice.md','evaluation-readiness.md','evaluation-results.md','browser-sandbox.md','first-frame-exposure.md','performance-2.2.md','reproduce-2.2.md']
for f in reports:shutil.copy2(ROOT/'docs'/f,OUT/f)
shutil.copytree(ROOT/'docs/milestone2.2',OUT/'milestone2.2',dirs_exist_ok=True)
shutil.copytree(ROOT/'evaluation',OUT/'evaluation',dirs_exist_ok=True)
for f in ['isolation-results.json','real-browser-results.json']:shutil.copy2(ROOT/'docs'/f,OUT/'milestone2.2'/f)
shutil.copy2(ROOT/'work/browser-results.json',OUT/'milestone2.2/mock-browser-results.json')
changed=['apps/extension/content.ts','packages/protocol/index.ts','scripts/browser-harness.mjs','scripts/fixtures.mjs','scripts/evaluate.py','scripts/acquire-benign.py','scripts/exposure.mjs','scripts/analyze-exposure.py','scripts/verify-browser-sandbox.mjs','scripts/verify-image-cache.mjs','scripts/prepare-performance-inputs.py','scripts/measure-sizes.py','scripts/measure-browser-sizes.mjs','scripts/report-milestone22.py','tests/test_evaluation.py','tests/integration/content-guard.mjs','tests/fixtures/exposure.html','tests/fixtures/exposure.js']
for f in changed:
 target=OUT/'implementation'/f;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/f,target)
with zipfile.ZipFile(OUT/'render-evidence.zip','w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for tag in ['baseline','diagnostic','fixed','fixed-final','parser-final']:
  folder=ROOT/'work'/('exposure-'+tag)
  for f in sorted(folder.glob('*')):
   if f.suffix in ['.json','.png']:z.write(f,str(f.relative_to(ROOT/'work')))
 for f in ROOT.glob('work/guard-*.png'):z.write(f,'deterministic/'+f.name)
with zipfile.ZipFile(OUT/'render-evidence.zip') as z:
 assert z.testzip() is None
 print('Frame archive entries',len(z.namelist()))
checks=[]
for f in sorted(OUT.rglob('*')):
 if f.is_file() and f.name!='checksums.json':checks.append({'file':str(f.relative_to(OUT)),'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
(OUT/'checksums.json').write_text(json.dumps(checks,indent=2),encoding='utf-8')
print('Delivery files',len(checks),'bytes',sum(r['bytes'] for r in checks),'report',OUT/'milestone-2.2.md')
