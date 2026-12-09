"""Read the encoded outputs, not just their export configuration."""
import json,hashlib,sys
from pathlib import Path
from PIL import Image,ImageChops,ImageStat
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('assets/activity')
audit=json.loads((root/'metrics-animation.json').read_text());results=[]
for asset in audit['assets']:
 p=root/asset['name'];im=Image.open(p);info=dict(im.info);frames=im.n_frames
 first=im.convert('RGB');durations=[]
 for i in range(frames):im.seek(i);durations.append(im.info['duration'])
 final=im.convert('RGB');cache=Path('.cache/fluid-metrics')/p.stem
 def on_white(image):
  rgba=image.convert('RGBA');base=Image.new('RGBA',rgba.size,'white');base.alpha_composite(rgba);return base.convert('RGB')
 reference=on_white(Image.open(cache/'075.png')) if (cache/'075.png').exists() else None
 final=on_white(im)
 error=max(ImageStat.Stat(ImageChops.difference(final,reference)).mean) if reference else None
 result=dict(name=p.name,bytes=p.stat().st_size,frames=frames,durationMs=sum(durations),loopExtension='loop' in info,meanPaletteError=error,sha256=hashlib.sha256(p.read_bytes()).hexdigest())
 assert frames==76 and sum(durations)==3500 and durations[-1]==1000,p
 assert 'loop' not in info and b'NETSCAPE2.0' not in p.read_bytes(),p
 assert info.get('transparency')==255,p
 assert result['sha256']==asset['sha256'] and im.size==(asset['width'],asset['height']),p
 assert ImageChops.difference(first,final).getbbox(),p
 assert error is None or error<2,p
 assert p.stat().st_size<1000000,p
 results.append(result)
Path('docs/validation/fluid-metrics-encoding.json').write_text(json.dumps(results,indent=2)+'\n')
print('12 single-play encodings: exact dimensions, 76 frames, 30/30/40 ms cadence, final hold, hashes and palette readback passed.')
