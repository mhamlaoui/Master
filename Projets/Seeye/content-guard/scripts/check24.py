"""Run targeted tests and retain machine-readable outcomes, preserving older reports."""
import argparse,json,subprocess,sys,time
import xml.etree.ElementTree as ET
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('suite',choices=['unit','isolation']);a=p.parse_args()
tag=f'{a.suite}-{int(time.time()*1000)}';folder=ROOT/'docs/milestone2.4';folder.mkdir(exist_ok=True)
xml=folder/(tag+'.xml')
files=['tests/test_policy23.py','tests/test_release24.py','tests/test_evaluation.py'] if a.suite=='unit' else ['tests/integration/test_isolation.py','tests/integration/test_real.py']
old=ROOT/'docs/isolation-results.json';original=old.read_bytes() if old.exists() else None
try:
    result=subprocess.run([sys.executable,'-m','pytest',*files,'-q',f'--junitxml={xml}'],cwd=ROOT,capture_output=True,text=True)
    (folder/(tag+'.log')).write_text(result.stdout+'\n'+result.stderr,encoding='utf-8')
    if a.suite=='isolation' and old.exists():(folder/(tag+'-probes.json')).write_bytes(old.read_bytes())
finally:
    if original is not None:old.write_bytes(original)
count=sum(int(s.attrib.get('tests',0)) for s in ET.parse(xml).getroot().iter('testsuite')) if xml.exists() else 0
out={'suite':a.suite,'exit_code':result.returncode,'tests':count,'junit':xml.name,'log':tag+'.log'}
(folder/(tag+'.json')).write_text(json.dumps(out,indent=2)+'\n')
print(result.stdout);print(json.dumps(out));raise SystemExit(result.returncode)
