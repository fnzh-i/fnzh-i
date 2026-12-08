"""Continuous squircle approximation and geometry-preserving monochrome logos."""
import xml.etree.ElementTree as ET
from pathlib import Path
ET.register_namespace('', 'http://www.w3.org/2000/svg')

def squircle_path(x,y,width,height,curvature=4.5):
 if width<=0 or height<=0 or not 2<=curvature<=5:raise ValueError('Positive dimensions and curvature between 2 and 5 required')
 # Four tangent-continuous cubics, matching the superellipse at 45 degrees.
 a=width/2;b=height/2;cx=x+a;cy=y+b;k=(2**(-1/curvature)-.5)/.375
 f=lambda n:format(n,'.4f').rstrip('0').rstrip('.')
 def coords(*v):return ' '.join(f(n) for n in v)
 return f'M{coords(cx,y)} C{coords(cx+k*a,y,x+width,cy-k*b,x+width,cy)} C{coords(x+width,cy+k*b,cx+k*a,y+height,cx,y+height)} C{coords(cx-k*a,y+height,x,cy+k*b,x,cy)} C{coords(x,cy-k*b,cx-k*a,y,cx,y)}Z'

def logo_svg(source,x,y,size,foreground,background,prefix):
 root=ET.fromstring(Path(source).read_text())
 if root.tag.rsplit('}',1)[-1]!='svg':raise ValueError('Expected SVG logo')
 if 'viewBox' not in root.attrib:raise ValueError('Logo needs a viewBox for proportional scaling')
 root.set('x',str(x));root.set('y',str(y));root.set('width',str(size));root.set('height',str(size));root.set('preserveAspectRatio','xMidYMid meet');root.set('fill',foreground)
 ids={e.get('id'):prefix+'-'+e.get('id') for e in root.iter() if e.get('id')}
 def visit(el,in_mask=False):
  tag=el.tag.rsplit('}',1)[-1]
  if tag in ['script','foreignObject','image']:raise ValueError('Logo must be self-contained geometric SVG')
  in_mask=in_mask or tag=='mask'
  for key,value in list(el.attrib.items()):
   if key.startswith('on'):raise ValueError('SVG event handlers are not allowed')
   if key.endswith('href') and not value.startswith('#'):raise ValueError('External SVG reference')
   if key=='id':el.set(key,ids[value])
   else:
    for old,new in ids.items():value=value.replace('url(#'+old+')','url(#'+new+')')
    if key.endswith('href') and value.startswith('#'):value='#'+ids.get(value[1:],value[1:])
    if key in ['fill','stroke'] and not in_mask and value not in ['none','transparent'] and not value.startswith('url('):
     value=background if value.lower() in ['white','#fff','#ffffff'] else foreground
    el.set(key,value)
  for child in el:visit(child,in_mask)
 visit(root)
 return ET.tostring(root,encoding='unicode')
