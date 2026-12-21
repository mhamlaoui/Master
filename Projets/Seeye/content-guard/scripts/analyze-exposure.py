import json,sys
from pathlib import Path
from PIL import Image
root=Path('work/exposure-'+sys.argv[1]);data=json.loads((root/'evidence.json').read_text(encoding='utf-8'));reports=[]
for case in data['cases']:
 received=[f for f in data['frames'] if f['case']==case['name']];frames=sorted([f for f in received if case['start_ms']<=f['timestamp']*1000<=case['end_ms']],key=lambda f:f['timestamp']);hits=[]
 for f in frames:
  im=Image.open(root/f['file']).convert('RGB');colors=im.getcolors(im.width*im.height)
  n=sum(count for count,(r,g,b) in colors if 210<=r<=235 and 40<=g<=65 and 40<=b<=65)
  if n>1000:hits.append(dict(f,red_pixels=n))
 times=[f['timestamp'] for f in frames];gaps=[(b-a)*1000 for a,b in zip(times,times[1:])]
 reports.append(dict(case,frames=len(frames),discarded_outside_capture_window=len(received)-len(frames),exposed_frames=len(hits),exposure_sample_span_ms=(hits[-1]['timestamp']-hits[0]['timestamp'])*1000 if hits else 0,first_exposed=hits[0] if hits else None,max_frame_gap_ms=max(gaps,default=None),passed=bool(frames) and (len(hits)==0 if case['expected']=='concealed' else len(hits)>0)))
result={'method':data['method'],'load':data['load'],'browser':data['browser'],'total_frames':len(data['frames']),'setup_failures':data.get('setupFailures',[]),'cache_hits':data.get('cacheHits',[]),'run_error':data.get('error'),'cases':reports,'failed_cases':[c['name'] for c in reports if not c['passed']]}
Path('docs/milestone2.2/exposure-'+sys.argv[1]+'.json').write_text(json.dumps(result,indent=2),encoding='utf-8');print(json.dumps({'frames':result['total_frames'],'failures':result['failed_cases'],'cases':[(r['name'],r['frames'],r['exposed_frames']) for r in reports]},indent=2))

if result['failed_cases'] or result['run_error'] or len(reports)!=40:raise SystemExit(1)
