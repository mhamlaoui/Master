import hashlib,json,urllib.request
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];m=json.loads((ROOT/'evaluation/met-benign/436535.metadata.json').read_text(encoding='utf-8'));assert m['isPublicDomain']
p=ROOT/'work/performance-original.jpg'
if not p.exists():p.write_bytes(urllib.request.urlopen(m['primaryImage'],timeout=45).read())
im=Image.open(p).convert('RGB');rows=[]
for name,size,quality in [('perfsmall',128,85),('perfmedium',512,85),('perflarge',1024,65)]:
 x=im.copy();x.thumbnail((size,size),Image.Resampling.LANCZOS);dest=ROOT/f'tests/fixtures/images/{name}.jpg';x.save(dest,quality=quality,optimize=True);assert dest.stat().st_size<=262144
 rows.append({'name':name,'dimensions':x.size,'bytes':dest.stat().st_size,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'transform':f'RGB Lanczos max{size} JPEG quality{quality} optimize'})
(ROOT/'evaluation/performance-inputs.json').write_text(json.dumps({'source':m['primaryImage'],'object_source':m['objectURL'],'license':'CC0-1.0','license_evidence':'https://www.metmuseum.org/policies/image-resources','original_sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'attribution':'Vincent van Gogh, Wheat Field with Cypresses; The Metropolitan Museum of Art','images':rows},indent=2),encoding='utf-8');print(rows)
