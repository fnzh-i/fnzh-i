#!/usr/bin/env python3
"""Offline readback: paths, safe vectors, real data, source hashes, and GIFs."""
from pathlib import Path
import re,json,hashlib,sys,html,xml.etree.ElementTree as ET
from urllib.parse import urlparse,parse_qs
ROOT=Path(__file__).resolve().parent.parent
ACTIVITY=Path(sys.argv[sys.argv.index('--activity')+1]).resolve() if '--activity' in sys.argv else ROOT/'assets/activity'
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
svg_paths=[p for p in (ROOT/'assets').rglob('*.svg') if ACTIVITY==ROOT/'assets/activity' or ROOT/'assets/activity' not in p.parents]
if ACTIVITY!=ROOT/'assets/activity':svg_paths+=list(ACTIVITY.glob('*.svg'))
for p in svg_paths:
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
for url in re.findall(r'(?:src|srcset)="(https?://[^"]+)"',readme):
 u=urlparse(html.unescape(url));q=parse_qs(u.query)
 check(u.scheme=='https' and ((u.netloc=='komarev.com' and u.path=='/ghpvc/' and q.get('username')==['fnzh-i']) or (u.netloc=='raw.githubusercontent.com' and u.path.startswith('/fnzh-i/fnzh-i/profile-assets/assets/activity/'))),'Unapproved image destination')
check(len(re.findall(r'<img src="https://komarev.com/ghpvc/',readme))==1,'Exactly one active profile counter')
snapshot=json.loads((ACTIVITY/'snapshot.json').read_text())
check(snapshot['scope']=='public-profile' and len(snapshot['days'])>=350,'Invalid activity scope/window')
check(snapshot.get('schemaVersion')==2,'Expected complete public-data snapshot')
metrics_path=ACTIVITY/'metrics-animation.json'
check(metrics_path.is_file(),'Missing fluid metrics export receipt')
if metrics_path.is_file():
 metrics=json.loads(metrics_path.read_text())
 check(metrics.get('snapshotHash')==hashlib.sha256(json.dumps(snapshot,ensure_ascii=False,separators=(',',':')).encode()).hexdigest(),'Fluid metrics use a different snapshot')
 expected={f'{kind}-animated-{mobile}{theme}.gif' for kind in ['streak','stats','languages'] for mobile in ['', 'mobile-'] for theme in ['light','dark']}
 check({a['name'] for a in metrics['assets']}==expected,'Missing fluid metric variants')
 for asset in metrics['assets']:
  p=ACTIVITY/asset['name'];check(p.is_file() and hashlib.sha256(p.read_bytes()).hexdigest()==asset['sha256'],'Fluid metric output hash mismatch: '+asset['name'])
  check(asset['loop'] is False and asset['frames']==76 and asset['entranceMs']==2500,'Invalid fluid metric playback receipt')
 for kind in ['streak','stats','languages']:
  for mobile in ['', 'mobile-']:
   for theme in ['light','dark']:
    source=(ACTIVITY/f'{kind}-{mobile}{theme}.svg').read_text()
    check('<text' not in source and 'Nunito' in source,'Metrics must use self-contained rounded outlines')
    check('<mask' not in source,'Static metrics must be fully settled and unmasked')
for p in ACTIVITY.glob('bit-explorer-static-*.svg'):
 s=p.read_text();check(s.count('publicly displayed contributions')==len(snapshot['days']),'Activity cell count mismatch')
 for d in snapshot['days']:check(f'{d["date"]}: {d["count"]} publicly displayed contributions' in s,'Contribution count mismatch')
for kind in ['shared']:
 p=ACTIVITY/'consumption.json'
 if p.exists():
  receipt=json.loads(p.read_text());expected={d['date']:d['count'] for d in snapshot['days'] if d['count']>0};seen={};running=0
  for e in receipt['route']:
   check(e['date'] not in seen,'Duplicate consumption');check(expected.get(e['date'])==e['count'],'Daily bite count mismatch');running+=e['count'];seen[e['date']]=e['count'];check(running==e['total'],'Consumed counter mismatch')
  check(seen==expected,'Route omits an active day');check(receipt['total']==sum(expected.values()),'Wrong completed consumption total');check(receipt['activeDays']==len(expected),'Wrong cleared-day total')
manifest=ROOT/'assets/source-manifest.json'
if manifest.exists():
 for p,h in json.loads(manifest.read_text()).items():check(hashlib.sha256((ROOT/p).read_bytes()).hexdigest()==h,'Source hash changed: '+p)
try:
 from PIL import Image,ImageChops,ImageStat
 gif_paths=[p for p in (ROOT/'assets').rglob('*.gif') if ACTIVITY==ROOT/'assets/activity' or ROOT/'assets/activity' not in p.parents]
 if ACTIVITY!=ROOT/'assets/activity':gif_paths+=list(ACTIVITY.glob('*.gif'))
 for p in gif_paths:
  im=Image.open(p);check(im.n_frames>=40,'GIF lacks frames: '+str(p))
  metrics=bool(re.match(r'^(streak|stats|languages)-animated-',p.name))
  check(('loop' not in im.info) if metrics else im.info.get('loop')==0,'Incorrect GIF playback mode: '+str(p))
  limit=8000000 if p.name.startswith('bit-explorer') else 1000000 if '-animated' in p.name else 600000
  check(p.stat().st_size<limit,'GIF too large: '+str(p));first=im.convert('RGB');im.seek(im.n_frames//2)
  check(ImageChops.difference(first,im.convert('RGB')).getbbox() is not None,'GIF has no visible animation: '+str(p))
  if p.name.startswith('bit-explorer'):
   im.seek(im.n_frames-1);check(ImageChops.difference(first,im.convert('RGB')).getbbox() is None,'Explorer loop boundary differs: '+str(p))
except ImportError:
 print('Pillow unavailable: GIF checks skipped (install scripts/requirements.txt for complete checks).')
print(f'{checked} checks; {len(errors)} failures.')
for e in errors:print('FAIL:',e)
raise SystemExit(bool(errors))
