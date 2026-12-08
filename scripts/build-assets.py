#!/usr/bin/env python3
"""Build portable outlined SVG branding and real-screenshot product cards.

Requires Pillow, fonttools[woff] and brotli. Run from repository root.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path('.cache/python').resolve()))
import base64, json, re, html
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT=Path(__file__).resolve().parent.parent
THEMES={
 'light':dict(bg='#F2F1EB',fg='#171717',accent='#2345E8',border='#D9D8D2',muted='#626262'),
 'dark':dict(bg='#101010',fg='#F2F1EB',accent='#91A6FF',border='#303030',muted='#A1A1AA')}
FONTS={}
for name in ['geist','geist-mono']:
 for weight in [400,500,700,800]:
  f=TTFont(ROOT/f'assets/branding/fonts/{name}-latin.woff2')
  if 'fvar' in f:f=instantiateVariableFont(f,{'wght':weight})
  FONTS[(name,weight)]=f
  dest=ROOT/f'.cache/fonts/{name}-{weight}.ttf';dest.parent.mkdir(parents=True,exist_ok=True)
  f.flavor=None;f.save(dest)

def text(s,x,y,size,color,weight=400,mono=False,tracking=0):
 f=FONTS[('geist-mono' if mono else 'geist',weight)];gs=f.getGlyphSet();cmap=f.getBestCmap();scale=size/f['head'].unitsPerEm
 paths=[];cur=x
 for c in s:
  glyph=cmap.get(ord(c),'.notdef');pen=SVGPathPen(gs)
  gs[glyph].draw(TransformPen(pen,(scale,0,0,-scale,cur,y)))
  if pen.getCommands():paths.append(pen.getCommands())
  cur+=gs[glyph].width*scale+tracking
 return f'<g aria-label="{html.escape(s,quote=True)}" fill="{color}"><path d="{" ".join(paths)}"/></g>'

def svg(w,h,title,body):
 return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img"><title>{html.escape(title)}</title>{body}</svg>\n'
def bit(theme,x,y,size=140,sleep=False):
 s=(ROOT/f'assets/bit/original-{theme}.svg').read_text();body=re.sub(r'^.*?<title>.*?</title>','',s).replace('</svg>','')
 if sleep:
  t=THEMES[theme];body=f'<rect x="20" y="24" width="100" height="100" rx="22" fill="{t["fg"]}"/><path d="M40 81H54 M80 81H96" stroke="{t["bg"]}" stroke-width="5" stroke-linecap="round"/>'+text('Zzz...',78,22,14,t['muted'],mono=True)
 return f'<g data-bit="true" transform="translate({x} {y}) scale({size/140})">{body}</g>'
def grid(t,w,h):
 return f'<defs><pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="{t["fg"]}" opacity=".18"/></pattern></defs><rect width="{w}" height="{h}" fill="{t["bg"]}"/><path d="M0 0H240V{h}H0Z M{w-240} 0H{w}V{h}H{w-240}Z" fill="url(#dots)"/>'
def build_branding():
 for theme,t in THEMES.items():
  b=grid(t,1280,456)
  b+=text('FN.SH',48,157,132,t['fg'],800,tracking=-7)+text('GITHUB / DEVELOPER PROFILE',50,36,13,t['muted'],mono=True,tracking=1)
  b+=f'<path d="M48 190H1232 M48 397H1232" stroke="{t["border"]}"/>'
  b+=text('Evert Matthew Matias',48,242,36,t['fg'],700,tracking=-1)
  b+=text('Full Stack Software Engineer',48,279,23,t['fg'])+text('MANILA, PHILIPPINES',48,319,14,t['muted'],mono=True)
  b+=text('Professionally engineered.',48,363,20,t['muted'])+text('Questionably documented.',316,363,20,t['muted'])
  b+=text('FNSH.DEV',48,432,14,t['accent'],500,mono=True,tracking=1)+text('BETWEEN DEPLOYMENTS.',910,432,14,t['muted'],mono=True)
  b+=bit(theme,954,120,224)+text('SMALL IN FORM.',959,351,12,t['muted'],mono=True)+text('CURIOUS BY DESIGN.',959,370,12,t['muted'],mono=True)
  (ROOT/f'assets/branding/header-{theme}.svg').write_text(svg(1280,456,'FN.SH — Evert Matthew Matias, Full Stack Software Engineer',b))
  m=grid(t,640,560)+text('GITHUB / DEVELOPER PROFILE',30,34,14,t['muted'],mono=True)
  m+=text('FN.SH',24,167,126,t['fg'],800,tracking=-6)+bit(theme,444,68,160)
  m+=f'<path d="M30 205H610 M30 492H610" stroke="{t["border"]}"/>'
  m+=text('Evert Matthew Matias',30,262,36,t['fg'],700,tracking=-1)
  m+=text('Full Stack Software Engineer',30,310,27,t['fg'])+text('MANILA, PHILIPPINES',30,350,17,t['muted'],mono=True)
  m+=text('Professionally engineered.',30,414,25,t['muted'])+text('Questionably documented.',30,448,25,t['muted'])
  m+=text('FNSH.DEV',30,533,16,t['accent'],mono=True)+text('BETWEEN DEPLOYMENTS.',330,533,16,t['muted'],mono=True)
  (ROOT/f'assets/branding/header-mobile-{theme}.svg').write_text(svg(640,560,'FN.SH — Evert Matthew Matias, Full Stack Software Engineer',m))
  f=grid(t,1280,182)+f'<path d="M48 1H1232" stroke="{t["border"]}"/>'
  f+=text('FN.SH',48,72,48,t['fg'],800,tracking=-2)+text('Professionally engineered. Questionably documented.',48,112,20,t['muted'])
  f+=text('EOF / END OF SOURCE FILE',48,153,12,t['muted'],mono=True)+text('FNSH.DEV',927,153,12,t['accent'],mono=True)+bit(theme,1076,22,126,True)
  (ROOT/f'assets/branding/footer-{theme}.svg').write_text(svg(1280,182,'FN.SH — End of source file. BIT is sleeping.',f))
  d=f'<rect width="1200" height="150" fill="{t["bg"]}"/><path d="M36 1H1164 M36 149H1164" stroke="{t["border"]}"/>'+bit(theme,34,14,112)
  d+=text('BIT / THE DIGITAL COMPANION',176,49,13,t['accent'],mono=True)+text('“Yes, I work here.”',176,97,30,t['fg'],700)+text('Small in form. Curious by design.',728,91,16,t['muted'])
  (ROOT/f'assets/bit/dialogue-{theme}.svg').write_text(svg(1200,150,'BIT says: Yes, I work here. Small in form. Curious by design.',d))

CATEGORIES=[
 ('frontend','Frontend Engineering',[('react','React'),('typescript','TypeScript'),('nextdotjs','Next.js'),('tailwindcss','Tailwind'),('javascript','JavaScript'),('html5','HTML'),('css','CSS')]),
 ('backend','Backend and API Systems',[('laravel','Laravel'),('php','PHP'),('nodedotjs','Node.js'),('express','Express'),('python','Python')]),
 ('mobile','Mobile Development',[('swift','Swift / SwiftUI'),('kotlin','Kotlin'),('androidstudio','Android Studio')]),
 ('data','Data and Infrastructure',[('mysql','MySQL'),('postgresql','PostgreSQL'),('docker','Docker'),('firebase','Firebase'),('supabase','Supabase'),('linux','Linux')]),
 ('tools','Development Tools',[('git','Git'),('postman','Postman'),('figma','Figma'),('n8n','n8n')])]
def build_strips():
 for theme,t in THEMES.items():
  for slug,title,icons in CATEGORIES:
   b=f'<rect width="1200" height="110" fill="{t["bg"]}"/>'
   for i,(name,label) in enumerate(icons):
    source=(ROOT/f'assets/technology/logos/{name}.svg').read_text()
    path=re.search(r'<path d="([^"]+)"',source).group(1)
    x=26+i*167
    b+=f'<g transform="translate({x} 22) scale(1.45)"><path d="{path}" fill="{t["fg"]}"/></g>'+text(label,x,89,15,t['muted'],500,mono=True)
   (ROOT/f'assets/technology/{slug}-{theme}.svg').write_text(svg(1200,110,title+': '+', '.join(v for _,v in icons),b))
   rows=(len(icons)+2)//3;mobile=f'<rect width="600" height="{rows*118}" fill="{t["bg"]}"/>'
   for i,(name,label) in enumerate(icons):
    source=(ROOT/f'assets/technology/logos/{name}.svg').read_text();p=re.search(r'<path d="([^"]+)"',source).group(1)
    x=20+(i%3)*200;y=12+(i//3)*118
    mobile+=f'<g transform="translate({x} {y}) scale(1.7)"><path d="{p}" fill="{t["fg"]}"/></g>'+text(label,x,y+79,19,t['muted'],500,mono=True)
   (ROOT/f'assets/technology/{slug}-mobile-{theme}.svg').write_text(svg(600,rows*118,title+': '+', '.join(v for _,v in icons),mobile))

def font(size,weight=400,mono=False):return ImageFont.truetype(str(ROOT/f'.cache/fonts/{"geist-mono" if mono else "geist"}-{weight}.ttf'),size)
def draw(im,s,xy,size=24,fill='#171717',weight=400,mono=False):ImageDraw.Draw(im).text(xy,s,font=font(size,weight,mono),fill=fill)
def paste_contain(im,path,box,radius=0):
 pic=Image.open(ROOT/path).convert('RGBA');pic.thumbnail((box[2],box[3]),Image.Resampling.LANCZOS)
 x=box[0]+(box[2]-pic.width)//2;y=box[1]+(box[3]-pic.height)//2
 if radius:
  mask=Image.new('L',pic.size,0);ImageDraw.Draw(mask).rounded_rectangle((0,0,pic.width,pic.height),radius,fill=255);pic.putalpha(mask)
 im.paste(pic,(x,y),pic)
def build_products():
 # Real screenshots are resized as a whole, never redrawn or extended.
 im=Image.new('RGB',(1280,640),'#F8F3E9');d=ImageDraw.Draw(im)
 bg=Image.open(ROOT/'assets/projects/source/notako-background.webp').convert('RGB').resize((580,640))
 im.paste(bg,(700,0));d.line((44,87,655,87),fill='#D9D0BF')
 draw(im,'01 / INDEPENDENT iOS APP',(44,35),17,mono=True,fill='#716A5E')
 paste_contain(im,'assets/projects/source/notako-icon.webp',(44,130,84,84),18)
 draw(im,'Notako',(44,244),82,weight=700)
 draw(im,'Make the grind',(48,350),32,weight=500);draw(im,'feel like a game.',(48,392),32,weight=500)
 draw(im,'Tasks. Notes. Calendar. Voice memos.',(48,468),21,fill='#625C50')
 draw(im,'SWIFT / SWIFTUI / SWIFTDATA',(48,542),16,mono=True,fill='#716A5E')
 draw(im,'AVAILABLE ON THE APP STORE / iOS',(48,582),16,weight=500,mono=True)
 d.rounded_rectangle((830,27,1106,620),36,fill='#171717')
 paste_contain(im,'assets/projects/source/notako.png',(837,34,262,578),28)
 im.save(ROOT/'assets/projects/notako-showcase.webp','WEBP',quality=88,method=6)
 for slug,num,title,bg,desc,stack in [
  ('notedbro','02','NotedBro','#F5F1FF','Context that carries forward.','PYTHON / MARKDOWN / GIT'),
  ('dolphub','03','DolpHub','#EEE FED'.replace(' ',''),'One link. Every project.','NEXT.JS / TYPESCRIPT / POSTGRESQL')]:
  card=Image.new('RGB',(640,560),bg);d=ImageDraw.Draw(card)
  draw(card,num+' / '+('DEVELOPER TOOLS' if slug=='notedbro' else 'STUDENT PORTFOLIOS'),(28,23),14,mono=True,fill='#626262')
  draw(card,title,(28,66),52,weight=700);draw(card,desc,(28,135),23)
  d.rounded_rectangle((25,194,615,516),8,fill='#202020' if slug=='notedbro' else '#F5F5F3',outline='#CDCDC5')
  paste_contain(card,f'assets/projects/source/{slug}.png',(28,197,584,316),4)
  draw(card,stack,(28,532),13,mono=True,fill='#626262')
  card.save(ROOT/f'assets/projects/{slug}-showcase.webp','WEBP',quality=90,method=6)

if __name__=='__main__':
 build_branding();build_strips();build_products();print('Built outlined branding, technology strips, and real-screenshot product cards.')
