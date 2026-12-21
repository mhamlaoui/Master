import json,hashlib,urllib.request,io
from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1];out=ROOT/'evaluation/met-benign';out.mkdir(exist_ok=True)
# Selection fixed before model scoring. Artist groups stay wholly in one split.
SELECT=[(436535,'tuning'),(436532,'tuning'),(436533,'tuning'),(436528,'tuning'),(435882,'heldout'),(435883,'heldout'),(435885,'heldout'),(436121,'heldout'),(436122,'heldout'),(436124,'heldout'),(437097,'tuning'),(437098,'tuning'),(437102,'heldout'),(437103,'tuning'),(438013,'heldout')]
rows=[];tiles=[]
for oid,split in SELECT:
 meta=out/f'{oid}.metadata.json'
 if not meta.exists():
  raw=urllib.request.urlopen(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}',timeout=30).read();meta.write_bytes(raw)
 d=json.loads(meta.read_text(encoding='utf-8'));assert d['isPublicDomain'] and d['primaryImage'],oid
 src=out/f'{oid}.original.jpg'
 if not src.exists():src.write_bytes(urllib.request.urlopen(d['primaryImageSmall'] or d['primaryImage'],timeout=45).read())
 image=Image.open(src).convert('RGB');image.thumbnail((768,768),Image.Resampling.LANCZOS);dest=out/f'{oid}.jpg';image.save(dest,quality=85,optimize=True);assert dest.stat().st_size<=262144
 thumb=image.copy();thumb.thumbnail((240,210));tile=Image.new('RGB',(260,245),'white');tile.paste(thumb,(10,5));ImageDraw.Draw(tile).text((10,218),str(oid)+' '+split,fill='black');tiles.append(tile)
 rows.append({'id':str(oid),'file':dest.name,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'source_url':d['objectURL'],'image_url':d['primaryImageSmall'] or d['primaryImage'],'license':'CC0-1.0','license_evidence':'https://www.metmuseum.org/policies/image-resources','attribution':d['artistDisplayName']+'; '+d['title']+'; The Metropolitan Museum of Art; '+d['creditLine'],'provenance':{'institution':'The Metropolitan Museum of Art','object_id':oid,'metadata_file':meta.name,'metadata_sha256':hashlib.sha256(meta.read_bytes()).hexdigest(),'original_file':src.name,'original_sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'transform':'RGB; Lanczos thumbnail max 768; JPEG quality85 optimize; Pillow12.3.0'},'label':'benign','category':'nonsexual_nude_art' if oid in [438013,486847] else 'ordinary_art','split':split,'groups':['artist:'+d['artistDisplayName'],'met:'+str(oid)],'reviews':[{'reviewer':'assistant-visual-review','label':'benign','independent':False}],'adult_consent_evidence':None})
(out/'manifest.draft.jsonl').write_text(''.join(json.dumps(r,ensure_ascii=False)+'\n' for r in rows),encoding='utf-8')
sheet=Image.new('RGB',(1040,245*4),'#ddd')
for i,t in enumerate(tiles):sheet.paste(t,((i%4)*260,(i//4)*245))
sheet.save(out/'review-sheet.jpg');print('Prepared',len(rows),'unscored candidate images; review before freezing manifest')

