"""Analyze retained local-fixture compositor samples; never a scanout guarantee."""
import argparse,json
from pathlib import Path
from PIL import Image

p=argparse.ArgumentParser();p.add_argument('folder',type=Path);args=p.parse_args()
data=json.loads((args.folder/'evidence.json').read_text());results=[]
for case in data['cases']:
    frames=sorted([f for f in data['frames'] if case['start_ms']<=f['timestamp']*1000<=case['end_ms']],key=lambda f:f['timestamp'])
    hits=[];blue_frames=0
    for frame in frames:
        im=Image.open(args.folder/frame['file']).convert('RGB')
        colors=im.getcolors(im.width*im.height)
        n=sum(n for n,(r,g,b) in colors if 210<=r<=235 and 40<=g<=65 and 40<=b<=65)
        blue=sum(n for n,(r,g,b) in colors if 35<=r<=65 and 100<=g<=125 and 195<=b<=220)
        blue_frames+=blue>1000
        if n>1000:hits.append({'file':frame['file'],'red_pixels':n})
    times=[f['timestamp']*1000 for f in frames]
    results.append({**case,'sample_count':len(frames),'red_exposed_frames':len(hits),'blue_visible_frames':blue_frames,'hits':hits,
                    'max_interframe_gap_ms':max([b-a for a,b in zip(times,times[1:])],default=None),
                    'first_sample_delay_ms':times[0]-case['start_ms'] if times else None,
                    'last_sample_to_end_ms':case['end_ms']-times[-1] if times else None,
                    'passed':bool(frames) and not hits and (data['mode']!='mock' or case['name']!='resume' or blue_frames>0)})
out={'tag':data['tag'],'mode':data['mode'],'method':'CDP PNG everyNthFrame=1; compositor timestamps; red pixel oracle >1000',
     'cases':results,'raw_frames':len(data['frames']),'run_error':data['error'],
     'passed':not data['error'] and all(r['passed'] for r in results),
     'limitation':'Asynchronous sampled compositor evidence; not every refresh or physical scanout. All media are owned harmless fixtures.'}
path=Path('docs/milestone2.4')/(data['tag']+'-pixels.json')
if path.exists():raise SystemExit('Preserve evidence: choose a new capture, do not overwrite analysis')
path.write_text(json.dumps(out,indent=2)+'\n')
print(json.dumps({'report':str(path),'passed':out['passed'],'cases':len(results),'frames':len(data['frames']),'exposed':sum(r['red_exposed_frames'] for r in results)}))
raise SystemExit(0 if out['passed'] else 1)
