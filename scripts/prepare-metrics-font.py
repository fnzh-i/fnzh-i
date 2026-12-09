"""Reproducible OFL Nunito Black outlines shared by static and animated cards."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path('.cache/python').resolve()))
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
font=instantiateVariableFont(TTFont('assets/branding/fonts/nunito-variable.ttf'),{'wght':900})
glyphs=font.getGlyphSet();cmap=font.getBestCmap();out={}
for code,name in cmap.items():
 if not (32<=code<=255 or chr(code) in '→–—…'):continue
 pen=SVGPathPen(glyphs,ntos=lambda n:format(n,'.3f').rstrip('0').rstrip('.') if n%1 else str(int(n)));glyphs[name].draw(pen)
 out[chr(code)]={'d':pen.getCommands(),'advance':font['hmtx'][name][0]}
# Stationary row pictograms are geometric symbols, not substituted text fonts.
for char,d in {'★':'M300 730L370 510H600L415 375L485 155L300 290L115 155L185 375L0 510H230Z','●':'M300 200A250 250 0 1 0 300 700A250 250 0 1 0 300 200','⑂':'M150 100V800H220V490H470V800H540V420H220V100Z','▣':'M50 150H550V750H50ZM130 230V670H470V230ZM220 320H380V580H220Z'}.items():out[char]={'d':d,'advance':650}
out['→']={'d':'M50 420H650L460 610L510 660L790 380L510 100L460 150L650 340H50Z','advance':840}
Path('scripts/vendor/nunito-black-glyphs.json').write_text(json.dumps({'family':'Nunito Black','weight':900,'unitsPerEm':font['head'].unitsPerEm,'capHeight':font['OS/2'].sCapHeight,'glyphs':out},separators=(',',':'))+'\n')
print('Prepared licensed Nunito Black outlines:',len(out),'glyphs')
