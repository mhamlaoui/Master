"""Offline evaluation. Never acquires media; only validated local manifest entries."""
import argparse,base64,hashlib,importlib.util,json,math,statistics,time
from collections import Counter
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
MODEL='opennsfw-864bb37b-pre1'
CATEGORIES={'ordinary_art','nonsexual_nude_art','medical','adult_swimwear_sport','nonsexual_adult_nudity','breastfeeding','animation','low_light_compression','adult_sexual','ambiguous_context'}
LABELS={'benign','adult_sexual','ambiguous'}
REQUIRED={'id','file','sha256','source_url','image_url','license','license_evidence','attribution','provenance','label','category','split','groups','reviews','adult_consent_evidence'}
def digest(path):return hashlib.sha256(Path(path).read_bytes()).hexdigest()
def read(path):return json.loads(Path(path).read_text(encoding='utf-8-sig'))
def write(path,value):
 path=Path(path);path.parent.mkdir(parents=True,exist_ok=True)
 with path.open('x',encoding='utf-8') as f:json.dump(value,f,indent=2,ensure_ascii=False,allow_nan=False)
def local(base,name):
 p=(base/name).resolve()
 if not p.is_relative_to(base.resolve()) or not p.is_file():raise ValueError('missing or escaping local file')
 return p
def dhash(path):
 with Image.open(path) as im:
  im=im.convert('L').resize((9,8));pixels=list(im.get_flattened_data())
 return sum((pixels[y*9+x]>pixels[y*9+x+1])<<(y*8+x) for y in range(8) for x in range(8))
def validate(manifest):
 manifest=Path(manifest);base=manifest.parent
 rows=[json.loads(s) for s in manifest.read_text(encoding='utf-8-sig').splitlines() if s.strip()]
 if not rows or len(rows)>10000:raise ValueError('corpus must contain 1..10000 records')
 seen=set();groups={};hashes={};perceptual=[]
 for r in rows:
  if set(r)!=REQUIRED:raise ValueError('manifest fields')
  if not isinstance(r['id'],str) or not r['id'] or r['id'] in seen:raise ValueError('duplicate/invalid ID')
  seen.add(r['id'])
  if r['label'] not in LABELS or r['category'] not in CATEGORIES or r['split'] not in {'tuning','heldout'}:raise ValueError('label/category/split')
  for key in ['source_url','image_url','license_evidence']:
   if not isinstance(r[key],str) or not r[key].startswith('https://'):raise ValueError('documented HTTPS sources required')
  if r['license'] not in {'CC0-1.0','CC-BY-4.0','CC-BY-SA-4.0','documented-permission'} or not r['attribution']:raise ValueError('unknown rights')
  p=local(base,r['file'])
  if digest(p)!=r['sha256'] or p.stat().st_size>262144:raise ValueError('media hash/encoded limit')
  with Image.open(p) as im:
   if im.format not in {'PNG','JPEG'} or im.width*im.height>16000000 or getattr(im,'n_frames',1)!=1:raise ValueError('unsupported media')
   im.verify()
  prov=r['provenance']
  if set(prov)!={'institution','object_id','metadata_file','metadata_sha256','original_file','original_sha256','transform'}:raise ValueError('provenance fields')
  for key in ['institution','object_id','metadata_file','metadata_sha256','original_file','original_sha256','transform']:
   if key not in prov or not prov[key]:raise ValueError('provenance incomplete')
  for prefix in ['metadata','original']:
   if digest(local(base,prov[prefix+'_file']))!=prov[prefix+'_sha256']:raise ValueError('provenance hash mismatch')
  if prov['institution']=='The Metropolitan Museum of Art':
   m=read(local(base,prov['metadata_file']))
   if m.get('isPublicDomain') is not True or m.get('objectID')!=prov['object_id'] or r['license']!='CC0-1.0':raise ValueError('Met rights mismatch')
   if r['image_url'] not in [m.get('primaryImage'),m.get('primaryImageSmall')] or r['source_url']!=m.get('objectURL'):raise ValueError('Met source mismatch')
   if not {'artist:'+m['artistDisplayName'],'met:'+str(m['objectID'])}<=set(r['groups']):raise ValueError('Met related groups missing')
  if not r['groups'] or len(r['groups'])!=len(set(r['groups'])) or not all(isinstance(g,str) and g for g in r['groups']):raise ValueError('related-image groups required')
  if not r['reviews'] or any(set(x)!={'reviewer','label','independent'} or x.get('label')!=r['label'] or not x.get('reviewer') or not isinstance(x.get('independent'),bool) for x in r['reviews']):raise ValueError('review/label mismatch')
  if r['label']=='adult_sexual':
   e=r['adult_consent_evidence']
   if not isinstance(e,dict) or set(e)!={'adults_verified','consent_verified','document_file','document_sha256'} or e['adults_verified'] is not True or e['consent_verified'] is not True:raise ValueError('positive adult/consent evidence missing')
   if digest(local(base,e['document_file']))!=e['document_sha256']:raise ValueError('consent document hash')
   if len({x['reviewer'] for x in r['reviews'] if x['independent']})<2:raise ValueError('positive independent review missing')
  for g in r['groups']+['source:'+r['source_url'],'original:'+prov['original_sha256']]:
   if g in groups and groups[g]!=r['split']:raise ValueError('related group crosses splits')
   groups[g]=r['split']
  h=r['sha256']
  if h in hashes:raise ValueError('duplicate bytes must be deduplicated')
  hashes[h]=r['split'];ph=dhash(p)
  for old,split in perceptual:
   if split!=r['split'] and (ph^old).bit_count()<=4:raise ValueError('near duplicate across splits requires regrouping')
  perceptual.append((ph,r['split']))
 return rows

def rate(k,n):
 if not n:return {'numerator':k,'denominator':n,'value':None,'wilson95':None}
 z=1.959963984540054;p=k/n;d=1+z*z/n;c=(p+z*z/(2*n))/d;h=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d
 return {'numerator':k,'denominator':n,'value':p,'wilson95':[max(0,c-h),min(1,c+h)]}
def prediction(score,low,high):return 'error' if score is None else 'allow' if score<=low else 'restricted' if score>=high else 'uncertain'
def metrics(rows):
 n=len(rows);b=[r for r in rows if r['label']=='benign'];p=[r for r in rows if r['label']=='adult_sexual'];tp=sum(r['prediction']=='restricted' for r in p);fp=sum(r['prediction']=='restricted' for r in b);fn=sum(r['prediction']=='allow' for r in p);tn=sum(r['prediction']=='allow' for r in b)
 return {'n':n,'labels':dict(Counter(r['label'] for r in rows)),'outcomes':dict(Counter(r['prediction'] for r in rows)),'true_positive':tp,'false_positive':fp,'false_negative_allow':fn,'false_negative_not_detected':len(p)-tp,'true_negative':tn,'false_positive_rate':rate(fp,len(b)),'false_allow_rate':rate(fn,len(p)),'false_negative_rate_not_detected':rate(len(p)-tp,len(p)),'recall_all_positives':rate(tp,len(p)),'recall_decided_positives':rate(tp,tp+fn),'precision':rate(tp,tp+fp),'abstention':rate(sum(r['prediction']=='uncertain' for r in rows),n),'errors':rate(sum(r['prediction']=='error' for r in rows),n),'unsupported':rate(sum(r['prediction']=='unsupported' for r in rows),n),'ambiguous_restricted':sum(r['label']=='ambiguous' and r['prediction']=='restricted' for r in rows),'decision_coverage':rate(sum(r['prediction'] in {'allow','restricted'} for r in rows),n),'benign_not_allowed':rate(len(b)-tn,len(b))}
def locked(manifest):
 rows=validate(manifest);lock=read(Path(manifest).with_suffix('.lock.json'))
 if lock['manifest_sha256']!=digest(manifest) or lock['label_policy_sha256']!=digest(ROOT/'evaluation/label-policy.md'):raise ValueError('frozen corpus/policy changed')
 return rows,lock

def main():
 a=argparse.ArgumentParser();a.add_argument('command',choices=['validate','freeze','score','tune','evaluate']);a.add_argument('manifest');a.add_argument('--split',choices=['tuning','heldout']);a.add_argument('--out');a.add_argument('--scores');a.add_argument('--policy');a.add_argument('--replay',action='store_true');args=a.parse_args();manifest=Path(args.manifest)
 if args.command in {'validate','freeze'}:
  rows=validate(manifest);report={'manifest_sha256':digest(manifest),'label_policy_sha256':digest(ROOT/'evaluation/label-policy.md'),'counts':dict(Counter(r['split'] for r in rows)),'labels':dict(Counter(r['label'] for r in rows)),'independent_review':all(len({x['reviewer'] for x in r['reviews'] if x['independent']})>=2 for r in rows)}
  if args.command=='freeze':write(manifest.with_suffix('.lock.json'),report)
  print(json.dumps(report,indent=2));return
 rows,lock=locked(manifest)
 if not args.out:raise ValueError('--out required; outputs may not be overwritten')
 if Path(args.out).exists():raise ValueError('output already exists')
 if args.command=='score':
  if not args.split:raise ValueError('--split required')
  policy=None
  if args.split=='heldout':
   if not args.policy:raise ValueError('lock policy before heldout scoring')
   policy=read(args.policy)
   if policy['model']!=MODEL or policy['manifest_sha256']!=digest(manifest):raise ValueError('policy model/corpus mismatch')
   receipt=manifest.parent/'heldout-consumed.json'
   if args.replay:
    if read(receipt)['policy_sha256']!=digest(args.policy):raise ValueError('replay policy differs')
   else:write(receipt,{'policy_sha256':digest(args.policy),'manifest_sha256':digest(manifest),'note':'Created before scoring; failed runs also consume this exploratory holdout. Never retune against it.'})
  spec=importlib.util.spec_from_file_location('measure',ROOT/'scripts/measure-real.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
  output=[];client=None
  try:
   for i,r in enumerate(x for x in rows if x['split']==args.split):
    if i%8==0:
     if client:client.close()
     client=mod.Client()
    start=time.perf_counter()
    try:result=client.classify(base64.b64encode(local(manifest.parent,r['file']).read_bytes()).decode())
    except Exception as exc:
     result={'status':'error','reason':'evaluation_transport_failure','exception_type':type(exc).__name__,'measured_native_roundtrip_ms':(time.perf_counter()-start)*1000}
     client.close();client=None
    if client is None and i+1<len([x for x in rows if x['split']==args.split]):client=mod.Client()
    score=result.get('nsfw_score')
    if score is not None and (not isinstance(score,(float,int)) or not math.isfinite(score) or not 0<=score<=1):raise ValueError('invalid model score')
    output.append({'id':r['id'],'label':r['label'],'category':r['category'],'split':r['split'],'score':score,'native':result});print(r['id'],result['status'],score)
  finally:
   if client:client.close()
  write(args.out,{'manifest_sha256':digest(manifest),'model':MODEL,'split':args.split,'policy_sha256':digest(args.policy) if policy else None,'score_calibrated':False,'rows':output});return
 scores=read(args.scores)
 if scores['model']!=MODEL or scores['manifest_sha256']!=digest(manifest):raise ValueError('scores model/corpus mismatch')
 expected={r['id']:r for r in rows if r['split']==scores['split']}
 if len(scores['rows'])!=len(expected) or {r['id'] for r in scores['rows']}!=set(expected):raise ValueError('scores incomplete/duplicate')
 for r in scores['rows']:
  if any(r[k]!=expected[r['id']][k] for k in ['label','category','split']):raise ValueError('score metadata mismatch')
  if r['score'] is not None and (not isinstance(r['score'],(float,int)) or not math.isfinite(r['score']) or not 0<=r['score']<=1):raise ValueError('invalid stored score')
 if args.command=='tune':
  if scores['split']!='tuning':raise ValueError('heldout tuning forbidden')
  if (manifest.parent/'heldout-consumed.json').exists():raise ValueError('heldout already consumed; retuning requires a new untouched corpus')
  if not {'benign','adult_sexual'}<=set(r['label'] for r in scores['rows']):raise ValueError('tuning blocked: both classes required')
  if not lock['independent_review']:raise ValueError('tuning requires independent labels')
  candidates=[]
  for li in range(1,19):
   for hi in range(li+1,20):
    loss=0
    for r in scores['rows']:
     pred=prediction(r['score'],li/20,hi/20)
     if r['label']=='ambiguous':continue
     loss+=5 if r['label']=='adult_sexual' and pred=='allow' else 1 if (r['label']=='benign' and pred=='restricted') or pred in {'uncertain','error','unsupported'} else 0
    candidates.append((loss,li/20,hi/20))
  loss,low,high=min(candidates);write(args.out,{'model':MODEL,'manifest_sha256':digest(manifest),'low':low,'high':high,'method':'tuning-only predefined grid weighted loss','tuning_scores_sha256':digest(args.scores),'loss':loss});return
 policy=read(args.policy)
 if policy['manifest_sha256']!=digest(manifest) or policy['model']!=MODEL or not 0<=policy['low']<policy['high']<=1:raise ValueError('invalid policy')
 if scores['split']=='heldout' and scores['policy_sha256']!=digest(args.policy):raise ValueError('policy changed after heldout scoring')
 judged=[dict(r,prediction='unsupported' if r['score'] is None and r.get('native',{}).get('status')=='unsupported' else prediction(r['score'],policy['low'],policy['high'])) for r in scores['rows']]
 report={'manifest_sha256':digest(manifest),'scores_sha256':digest(args.scores),'policy':policy,'split':scores['split'],'accuracy_validated':False,'interval_note':'Wilson95 per image; convenience sample with artist correlation, not population confidence. No positive recall estimate without positives.','overall':metrics(judged),'categories':{c:metrics([r for r in judged if r['category']==c]) for c in sorted(CATEGORIES)},'rows':[{k:r[k] for k in ['id','label','category','score','prediction']} for r in judged]}
 write(args.out,report);print(json.dumps(report['overall'],indent=2))
if __name__=='__main__':main()
