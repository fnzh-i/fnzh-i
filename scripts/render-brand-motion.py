import importlib.util,json
from pathlib import Path
from PIL import Image,ImageChops,GifImagePlugin
spec=importlib.util.spec_from_file_location('explorer',Path('scripts/render-explorer.py'));mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
results=[]
for name in ['header','footer','eating']:
 data=json.loads(Path(f'.cache/branding/{name}-frames.json').read_text())
 for theme,t in mod.THEMES.items():
  for mobile in ([False,True] if name=='header' else [False]):
   source=f'{name}{"-mobile" if mobile else ""}-{theme}';base=Image.open(f'.cache/branding/{source}.png').convert('RGB')
   if name=='header':x,y,scale=(444,68,160/140) if mobile else (954,120,224/140)
   elif name=='footer':x,y,scale=1076,22,.9
   else:x,y,scale=50,25,1
   dest=f'assets/branding/{name}-animated{"-mobile" if mobile else ""}-{theme}.gif' if name!='eating' else f'assets/bit/eating-reference-{theme}.gif'
   palette=None;previous=None;total=0
   with open(dest,'wb') as out:
    for i,f in enumerate(data['frames']):
     im=base.copy();pic=mod.bit_picture(f,t,scale);im.paste(pic,(round(x-7*scale),round(y-7*scale)),pic)
     if palette is None:
      palette=im.quantize(colors=128);current=im.quantize(palette=palette,dither=Image.Dither.NONE);header,_=GifImagePlugin.getheader(current,info={'loop':0});[out.write(b) for b in header]
     else:current=im.quantize(palette=palette,dither=Image.Dither.NONE)
     box=ImageChops.difference(current.convert('RGB'),previous.convert('RGB')).getbbox() if previous else (0,0,*base.size)
     box=box or (0,0,1,1);delta=current.crop(box);delta.putpalette(palette.getpalette());ms=30 if i%3<2 else 40;total+=ms
     for block in GifImagePlugin.getdata(delta,offset=box[:2],duration=ms,disposal=1):out.write(block)
     previous=current
    out.write(b';')
   r=dict(path=dest,frames=len(data['frames']),durationMs=total,averageFps=len(data['frames'])/(total/1000),bytes=Path(dest).stat().st_size);results.append(r);print(r,flush=True)
Path('.cache/previews').mkdir(parents=True,exist_ok=True)
Path('.cache/previews/branding-animation-audit.json').write_text(json.dumps(results,indent=2)+'\n')
