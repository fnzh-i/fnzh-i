#!/usr/bin/env python3
"""Offline readback: paths, safe vectors, real data, source hashes, and GIFs."""
from pathlib import Path
import re,json,hashlib,xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parent.parent
readme=(ROOT/'README.md').read_text()
errors=[];checked=0
def check(ok,msg):
 global checked
 checked+=1
 if not ok:errors.append(msg)
paths=re.findall(r'(?:src|srcset)="([^"]+)"|\]\(([^)]+)\)',readme)
for pair in paths:
 p=next(x for x in pair if x)
 if re.match(r'^(https?://|mailto:|#)',p):continue
 p=p.split('#')[0]
 check((ROOT/p).is_file(),'Missing README path: '+p)
for p in (ROOT/'assets').rglob('*.svg'):
 try:
  tree=ET.fromstring(p.read_text());check(True,str(p))
  for el in tree.iter():
   check(el.tag.rsplit('}',1)[-1] not in ['script','foreignObject'],'Unsupported SVG: '+str(p))
   for k,v in el.attrib.items():
    check(not k.startswith('on'),'Event handler in '+str(p))
    if k.endswith('href'):check(not v.startswith(('https:','http:','file:')),'Remote SVG reference in '+str(p))
 except ET.ParseError:check(False,'Invalid SVG: '+str(p))
for theme,fg in [('light','#171717'),('dark','#F2F1EB')]:
 s=(ROOT/f'assets/bit/original-{theme}.svg').read_text()
 check('viewBox="0 0 140 140"' in s,'BIT viewBox')
 check('x="20" y="20" width="100" height="100" rx="22"' in s,'BIT body')
 check('cx="120" cy="20" r="7"' in s,'BIT status dot')
 check(fg in s,'BIT appearance')
check('FNZRacer' not in readme and 'Currently Building' not in readme,'Removed sections returned')
for s in ['Between deployments.','Built. Shipped. In use.','Professionally engineered. Questionably documented.','Small in form. Curious by design.','fanshi.dev@gmail.com']:
 check(s in readme,'Missing required copy: '+s)
check(re.findall(r'(\d\d) / (?:INTRODUCTION|SELECTED WORK|TECHNICAL CAPABILITIES|GITHUB ACTIVITY|PHILOSOPHY|CONTACT|UNDOCUMENTED FEATURES)',readme)==['01','02','03','04','05','06','07'],'Section numbering')
check(not re.search(r'(?:src|srcset)="https?://',readme),'README requests external image service')
snapshot=json.loads((ROOT/'assets/activity/snapshot.json').read_text())
check(snapshot['scope']=='public-profile' and len(snapshot['days'])>=350,'Invalid activity scope/window')
for p in (ROOT/'assets/activity').glob('contributions-*-static.svg'):
 s=p.read_text();check(s.count('publicly displayed contributions')==len(snapshot['days']),'Activity cell count mismatch')
 for d in snapshot['days']:check(f'{d["date"]}: {d["count"]} publicly displayed contributions' in s,'Contribution count mismatch')
manifest=ROOT/'assets/source-manifest.json'
if manifest.exists():
 for p,h in json.loads(manifest.read_text()).items():check(hashlib.sha256((ROOT/p).read_bytes()).hexdigest()==h,'Source hash changed: '+p)
try:
 from PIL import Image,ImageChops,ImageStat
 for p in (ROOT/'assets').rglob('*.gif'):
  im=Image.open(p);check(im.n_frames>=40,'GIF lacks frames: '+str(p));check(im.info.get('loop')==0,'GIF not looped: '+str(p))
  check(p.stat().st_size<600000,'GIF too large: '+str(p));first=im.convert('RGB');im.seek(im.n_frames//2)
  check(ImageChops.difference(first,im.convert('RGB')).getbbox() is not None,'GIF has no visible animation: '+str(p))
except ImportError:
 print('Pillow unavailable: GIF checks skipped (install scripts/requirements.txt for complete checks).')
print(f'{checked} checks; {len(errors)} failures.')
for e in errors:print('FAIL:',e)
raise SystemExit(bool(errors))
