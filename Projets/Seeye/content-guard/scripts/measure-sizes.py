import base64,importlib.util,json
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];spec=importlib.util.spec_from_file_location('m',ROOT/'scripts/measure-real.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
rows=[]
for name in ['perfsmall','perfmedium','perflarge']:
 p=ROOT/f'tests/fixtures/images/{name}.jpg';data=p.read_bytes();client=m.Client()
 try:
  for i in range(11):
   r=client.classify(base64.b64encode(data).decode());assert r.get('nsfw_score') is not None,r
   rows.append({'input':name,'bytes':len(data),'dimensions':list(Image.open(p).size),'sample':i,'result':r})
 finally:client.close()
summaries={}
for name in ['perfsmall','perfmedium','perflarge']:
 rr=[r['result'] for r in rows if r['input']==name and r['sample']>0]
 summaries[name]={k:m.summary([r['timings'][k] for r in rr]) for k in ['decode_ms','preprocess_ms','inference_ms','worker_total_ms','worker_cpu_ms']}
 summaries[name]['native_roundtrip_ms']=m.summary([r['measured_native_roundtrip_ms'] for r in rr]);summaries[name]['peak_working_set_bytes']=max(r['metrics']['peak_working_set_bytes'] for r in rr)
(ROOT/'docs/milestone2.2/native-sizes.json').write_text(json.dumps({'note':'Same licensed benign artwork at 3 resolutions; performance only. 1 cold then 10 warm per size; three sequential workers.','summary':summaries,'rows':rows},indent=2),encoding='utf-8');print(json.dumps(summaries,indent=2))
