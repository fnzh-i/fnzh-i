from pathlib import Path
import sys
sys.path.insert(0,str(Path('.cache/python').resolve()))
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
out=Path('.cache/fonts');out.mkdir(parents=True,exist_ok=True)
for name in ['geist','geist-mono']:
 for weight in [400,700]:
  f=TTFont(f'assets/branding/fonts/{name}-latin.woff2')
  if 'fvar' in f:f=instantiateVariableFont(f,{'wght':weight})
  f.flavor=None;f.save(out/f'{name}-{weight}.ttf')
