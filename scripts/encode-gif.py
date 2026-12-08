from pathlib import Path
import sys
from PIL import Image
folder,out,delay=sys.argv[1:]
frames=[]
for p in sorted(Path(folder).glob('*.png')):
 im=Image.open(p).convert('RGB')
 # A fixed palette avoids frame-to-frame quantization shimmer.
 if not frames:palette=im.quantize(colors=96)
 frames.append(im.quantize(palette=palette,dither=Image.Dither.NONE))
frames[0].save(out,save_all=True,append_images=frames[1:],duration=int(delay),loop=0,optimize=True,disposal=1)
