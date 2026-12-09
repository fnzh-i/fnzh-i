"""Palette-aware delta GIF, one playback, then hold the exact final frame."""
import sys
from pathlib import Path
from PIL import Image,ImageChops,GifImagePlugin
source,dest=map(Path,sys.argv[1:3]);files=sorted(source.glob('[0-9][0-9][0-9].png'))
if len(files)!=76:raise ValueError('Incomplete 30 fps entrance capture')
# Include settled typography, language colors, and intermediate alpha fades in one palette.
samples=[Image.open(files[i]).convert('RGB').resize((300,175)) for i in [0,9,18,30,45,60,75]]
atlas=Image.new('RGB',(300,175*len(samples)))
for i,im in enumerate(samples):atlas.paste(im,(0,i*175))
adaptive=atlas.quantize(colors=223,method=Image.Quantize.MEDIANCUT)
final_rgba=Image.open(files[-1]).convert('RGBA')
dominant=[color[:3] for _,color in sorted(final_rgba.getcolors(final_rgba.width*final_rgba.height),reverse=True) if color[3]==255][:32]
while len(dominant)<32:dominant.append(dominant[0])
palette=Image.new('P',(1,1));palette.putpalette(adaptive.getpalette()[:223*3]+[c for rgb in dominant for c in rgb]+[255,0,255])
previous=None
with dest.open('wb') as out:
 for i,file in enumerate(files):
  rgba=Image.open(file).convert('RGBA');frame=rgba.convert('RGB').quantize(palette=palette,dither=Image.Dither.NONE)
  # Pillow's fixed-palette quantizer uses a coarse color lookup. Restore exact
  # dominant colors explicitly, preserving brand tokens and language colors.
  channels=rgba.getchannel('R'),rgba.getchannel('G'),rgba.getchannel('B')
  for index,rgb in enumerate(dominant,223):
   masks=[channel.point(lambda value,wanted=wanted:255 if value==wanted else 0) for channel,wanted in zip(channels,rgb)]
   frame.paste(index,mask=ImageChops.multiply(ImageChops.multiply(masks[0],masks[1]),masks[2]))
  frame.paste(255,mask=rgba.getchannel('A').point(lambda a:255 if a<128 else 0))
  if previous is None:
   # No NETSCAPE loop extension means play once (loop=0 would mean forever).
   header,_=GifImagePlugin.getheader(frame,info={'transparency':255});[out.write(block) for block in header]
   box=(0,0,*frame.size)
  else:box=ImageChops.difference(frame.convert('RGB'),previous.convert('RGB')).getbbox() or (0,0,1,1)
  delta=frame.crop(box);delta.putpalette(palette.getpalette())
  duration=1000 if i==75 else (30 if i%3<2 else 40)
  for block in GifImagePlugin.getdata(delta,offset=box[:2],duration=duration,disposal=1,transparency=255):out.write(block)
  previous=frame
 out.write(b';')
print(dest, dest.stat().st_size,'bytes / 76 frames / no loop extension',flush=True)
