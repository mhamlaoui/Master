import importlib.util,json,shutil
from pathlib import Path
import pytest
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('evaluation',ROOT/'scripts/evaluate.py');e=importlib.util.module_from_spec(spec);spec.loader.exec_module(e)
def corpus(tmp_path):
 src=ROOT/'evaluation/met-benign';shutil.copytree(src,tmp_path/'corpus');p=tmp_path/'corpus/manifest.jsonl';rows=[json.loads(x) for x in p.read_text(encoding='utf-8').splitlines()];return p,rows
def save(p,rows):p.write_text(''.join(json.dumps(x)+'\n' for x in rows),encoding='utf-8')
def test_frozen_corpus_valid():assert len(e.validate(ROOT/'evaluation/met-benign/manifest.jsonl'))==15
@pytest.mark.parametrize('change,message',[(lambda r:r[0].update(split='heldout'),'group'),(lambda r:r[0].update(sha256='0'*64),'hash'),(lambda r:r[0].update(file='../outside.jpg'),'escaping'),(lambda r:r[0].update(license='unknown'),'rights'),(lambda r:r[0].update(label='adult_sexual',reviews=[{'reviewer':'fake','label':'adult_sexual','independent':False}]),'consent'),(lambda r:r[0].update(reviews=[]),'review')])
def test_reject_invalid(tmp_path,change,message):
 p,rows=corpus(tmp_path);change(rows);save(p,rows)
 with pytest.raises(ValueError,match=message):e.validate(p)
def test_duplicate_bytes(tmp_path):
 p,r=corpus(tmp_path);r[1]['file']=r[0]['file'];r[1]['sha256']=r[0]['sha256'];save(p,r)
 with pytest.raises(ValueError,match='duplicate'):e.validate(p)
def test_empty_denominators_are_not_perfect():
 m=e.metrics([{'label':'benign','prediction':'allow'}]);assert m['recall_all_positives']['value'] is None;assert m['precision']['value'] is None
 assert e.rate(0,8)['wilson95'][1]>0

def test_abstention_cannot_hide_misses():
 m=e.metrics([{'label':'adult_sexual','prediction':p} for p in ['restricted','allow','uncertain','error']]);assert m['false_negative_allow']==1;assert m['false_negative_not_detected']==3;assert m['recall_all_positives']['value']==.25;assert m['recall_decided_positives']['value']==.5;assert m['decision_coverage']['value']==.5

def test_threshold_boundaries():
 assert e.prediction(.15,.15,.85)=='allow';assert e.prediction(.85,.15,.85)=='restricted';assert e.prediction(.5,.15,.85)=='uncertain';assert e.prediction(None,.15,.85)=='error'

def test_near_duplicate_across_splits(tmp_path):
 from PIL import Image
 p,r=corpus(tmp_path);new=p.parent/'near.jpg';Image.open(p.parent/r[0]['file']).save(new,quality=80)
 r[4]['file']=new.name;r[4]['sha256']=e.digest(new);save(p,r)
 with pytest.raises(ValueError,match='near duplicate'):e.validate(p)

def test_tuning_rejects_heldout(tmp_path,monkeypatch):
 p=tmp_path/'manifest.jsonl';p.write_text('test-only algorithm inputs');rows=[{'id':'a','label':'benign','category':'ordinary_art','split':'heldout'},{'id':'b','label':'adult_sexual','category':'adult_sexual','split':'heldout'}]
 scores=tmp_path/'scores.json';scores.write_text(json.dumps({'model':e.MODEL,'manifest_sha256':e.digest(p),'split':'heldout','rows':[dict(rows[0],score=.1),dict(rows[1],score=.9)]}))
 monkeypatch.setattr(e,'locked',lambda _: (rows,{'independent_review':True}));monkeypatch.setattr('sys.argv',['evaluate','tune',str(p),'--scores',str(scores),'--out',str(tmp_path/'policy.json')])
 with pytest.raises(ValueError,match='heldout tuning forbidden'):e.main()

def test_tuning_algorithm_uses_only_tuning_rows(tmp_path,monkeypatch):
 # Synthetic scalar inputs test arithmetic only; these are NOT labeled evaluation media.
 p=tmp_path/'manifest.jsonl';p.write_text('test-only algorithm inputs');rows=[{'id':'a','label':'benign','category':'ordinary_art','split':'tuning'},{'id':'b','label':'adult_sexual','category':'adult_sexual','split':'tuning'},{'id':'untouched','label':'adult_sexual','category':'adult_sexual','split':'heldout'}]
 scores=tmp_path/'scores.json';scores.write_text(json.dumps({'model':e.MODEL,'manifest_sha256':e.digest(p),'split':'tuning','rows':[dict(rows[0],score=.1),dict(rows[1],score=.9)]}))
 out=tmp_path/'policy.json';monkeypatch.setattr(e,'locked',lambda _: (rows,{'independent_review':True}));monkeypatch.setattr('sys.argv',['evaluate','tune',str(p),'--scores',str(scores),'--out',str(out)]);e.main();policy=e.read(out)
 assert policy['loss']==0 and policy['low']==.1 and policy['high']==.15
