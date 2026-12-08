#!/usr/bin/env python3
"""Stream 30 Hz sampled spring motion to delta-encoded GIFs, without a browser.

The 30/30/40 ms GIF frame cadence averages exactly 30 fps, subject to viewer timing.
"""
import json, math, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageChops, GifImagePlugin

THEMES={
 'light':dict(bg='#F2F1EB',fg='#171717',accent='#2345E8',muted='#626262',border='#D9D8D2',heat=['#DDDDD6','#C1CCFF','#879DFA','#4A65EB','#2345E8']),
 'dark':dict(bg='#101010',fg='#F2F1EB',accent='#91A6FF',muted='#A1A1AA',border='#303030',heat=['#252525','#263767','#3853A1','#5877DF','#91A6FF'])}
FONT=Path('.cache/fonts/geist-mono-400.ttf')
def font(n):
 if FONT.exists():return ImageFont.truetype(str(FONT),n)
 return ImageFont.load_default(size=n)
FONTS={n:font(n) for n in range(9,18)}
def text(draw,xy,s,size,color):draw.text(xy,s,font=FONTS[size],fill=color)
def cubic(p,steps=12):
 result=[]
 for i in range(steps+1):
  u=i/steps;s=1-u;result.append((s**3*p[0]+3*s*s*u*p[2]+3*s*u*u*p[4]+u**3*p[6],s**3*p[1]+3*s*s*u*p[3]+3*s*u*u*p[5]+u**3*p[7]))
 return result
def bit_picture(f,t,scale):
 # Independent body, gaze/blink, mouth and dot layers, drawn at 3x and reduced.
 q=3;pic=Image.new('RGBA',(154*q,154*q));d=ImageDraw.Draw(pic);v=f['values'];rig=f['rig'];g=f['gaze'];blink=f['blink']
 tilt=(v[36]+rig[3])*math.pi/180;sx=rig[0]/math.sqrt(v[38]);sy=rig[1]*v[38];lift=v[37]+rig[2]
 def point(x,y):
  x=(x-70)*sx;y=(y-70)*sy
  return ((70+x*math.cos(tilt)-y*math.sin(tilt)+7)*q,(70+x*math.sin(tilt)+y*math.cos(tilt)+lift+7)*q)
 outline=[]
 for cx,cy,start in [(42,42,180),(98,42,270),(98,98,0),(42,98,90)]:
  for i in range(13):
   a=(start+i*90/12)*math.pi/180;outline.append(point(cx+22*math.cos(a),cy+22*math.sin(a)))
 d.polygon(outline,fill=t['fg'])
 def line(points,width,opacity=1):
  if opacity<.015:return
  pts=[point(x+g[0],70+(y-70)*blink+g[1]) for x,y in points];w=max(1,round(width*q))
  # RGBA draw on the transparent layer retains smooth numerical opacity.
  color=tuple(int(t['bg'][i:i+2],16) for i in (1,3,5))+(int(max(0,min(1,opacity))*255),)
  d.line(pts,fill=color,width=w,joint='curve');r=w/2
  for x,y in [pts[0],pts[-1]]:d.ellipse((x-r,y-r,x+r,y+r),fill=color)
 for i in [0,18]:
  line(cubic(v[i:i+8]),v[i+8]);line(cubic(v[i+9:i+17]),6,v[i+17])
 if v[42]>.01:
  points=[point(70+v[43]*math.cos(i*math.pi/16),94+v[44]*math.sin(i*math.pi/16)) for i in range(33)]
  d.polygon(points,fill=t['bg'])
 cx=(127+f['dot'][0])*q;cy=(27+f['dot'][1]+f['dot'][2])*q;r=7*v[39]*q
 if v[40]>.3:d.ellipse((cx-r,cy-r,cx+r,cy+r),fill='#7893FF' if t is THEMES['dark'] else t['accent'])
 else:d.text((80*q,6*q),'Zzz...',font=font(14*q),fill=t['muted'])
 result=pic.resize((round(154*scale),round(154*scale)),Image.Resampling.LANCZOS)
 return result

def render(kind,theme,output):
 data=json.loads(Path(f'.cache/animation/{kind}.json').read_text());l=data['layout'];tl=data['timeline'];frames=data['frames'];t=THEMES[theme];mobile=kind=='mobile';w=l['width'];h=l['height']
 original=Image.new('RGB',(w,h),t['bg']);d=ImageDraw.Draw(original)
 text(d,(24 if mobile else 36,13),'FN.SH / CONTRIBUTION EXPLORER',15,t['muted'])
 text(d,(24 if mobile else 36,38),'BIT.EXE / SIMULATED CONSUMPTION',12 if mobile else 13,t['accent'])
 for c in l['cells']:d.rounded_rectangle((c['x'],c['y'],c['x']+l['size']-1,c['y']+l['size']-1),radius=1.5 if mobile else 3,fill=t['heat'][c['level']])
 seen=set()
 import datetime
 for c in l['cells']:
  month=c['date'][:7]
  if month not in seen:
   seen.add(month);name=datetime.date.fromisoformat(c['date']).strftime('%b');text(d,(c['x'],l['oy']+7*l['step']+2),name,9 if mobile else 11,t['muted'])
 for row,name in [(1,'M'),(3,'W'),(5,'F')]:text(d,(l['ox']-20,l['oy']+row*l['step']),name,9 if mobile else 11,t['muted'])
 checked=datetime.datetime.fromisoformat(data['snapshot']['fetchedAt'].replace('Z','+00:00')).astimezone(datetime.timezone(datetime.timedelta(hours=8))).strftime('%Y-%m-%d %H:%M PHT')
 text(d,(24 if mobile else 760,258 if mobile else 286),'DATA UPDATED: '+checked,10 if mobile else 11,t['muted'])
 base=original.copy();last_cleared=0;previous=None;palette=None;duration=0;peak_box=0
 out=Path(output)/f'bit-explorer-{"mobile-" if mobile else ""}{theme}.gif'
 with out.open('wb') as stream:
  for f in frames:
   # Consume each active cell once; retain neutral trail in the evolving background.
   if f['cleared']>last_cleared:
    bd=ImageDraw.Draw(base)
    for e in tl['events'][last_cleared:f['cleared']]:
     c=l['cells'][e['index']];bd.rectangle((c['x']-1,c['y']-1,c['x']+l['size'],c['y']+l['size']),fill=t['bg']);bd.rounded_rectangle((c['x'],c['y'],c['x']+l['size']-1,c['y']+l['size']-1),radius=1.5 if mobile else 3,fill=t['heat'][0],outline=t['border'])
    last_cleared=f['cleared']
   if f['i']>=tl['restoreAt']:
    im=Image.blend(base,original,f['restore'])
   elif f['i']==len(frames)-1:im=original.copy()
   else:im=base.copy()
   # The final frame equals the initial calendar, counters and exact pose.
   if f['i']==len(frames)-1:im=original.copy()
   draw=ImageDraw.Draw(im)
   if f['attraction']>0 and f['event']>=0:
    e=tl['events'][f['event']];c=l['cells'][e['index']];a=f['attraction'];mx=f['x']+70*l['scale'];my=f['y']+94*l['scale'];cx=c['x']+l['size']/2;cy=c['y']+l['size']/2
    draw.rectangle((c['x']-1,c['y']-1,c['x']+l['size'],c['y']+l['size']),fill=t['bg'])
    px=cx+(mx-cx)*a;py=cy+(my-cy)*a;r=l['size']*(1-a)/2
    draw.rounded_rectangle((px-r,py-r,px+r,py+r),radius=max(.1,r*.25),fill=t['heat'][c['level']])
    for particle in range(f['particles']):
     u=min(1,a+particle*.08);x=cx+(mx-cx)*u+math.sin(u*math.pi)*(particle-1)*3;y=cy+(my-cy)*u;r=max(.25,1.5*(1-u));draw.rectangle((x-r,y-r,x+r,y+r),fill=t['accent'])
   pic=bit_picture(f,t,l['scale']);im.paste(pic,(round(f['x']-7*l['scale']),round(f['y']-7*l['scale'])),pic)
   draw=ImageDraw.Draw(im)
   text(draw,(24 if mobile else 36,181 if mobile else 254),f"CONTRIBUTIONS CONSUMED: {f['consumed']:04d}",15 if mobile else 16,t['fg'])
   text(draw,(24 if mobile else 710,205 if mobile else 254),f"ACTIVE DAYS CLEARED: {f['cleared']:03d} / {tl['activeDays']}",15 if mobile else 16,t['fg'])
   if f['i']<24 or f['i']>=tl['restoreAt']:status='BIT: Initializing appetite...'
   elif f['cleared']==tl['activeDays']:status='BIT: All contributions successfully digested.' if tl['activeDays'] else 'BIT: Nothing to eat here. An undocumented day off.'
   elif f['consumed']>=tl['total']*.75:status='BIT: 75% digested. Still hungry.'
   elif f['consumed']>=tl['total']*.5:status='BIT: Halfway through. Still hungry.'
   elif f['consumed']>=tl['total']*.25:status='BIT: 25% digested. Still hungry.'
   else:status='BIT: Professionally hungry.'
   text(draw,(24 if mobile else 36,232 if mobile else 283),status,12 if mobile else 13,t['accent'])
   if palette is None:
    palette=im.quantize(colors=128);current=im.quantize(palette=palette,dither=Image.Dither.NONE)
    header,_=GifImagePlugin.getheader(current,info={'loop':0});[stream.write(block) for block in header]
   else:current=im.quantize(palette=palette,dither=Image.Dither.NONE)
   box=ImageChops.difference(current.convert('RGB'),previous.convert('RGB')).getbbox() if previous else (0,0,w,h)
   if not box:box=(0,0,1,1)
   delta=current.crop(box);delta.putpalette(palette.getpalette());ms=30 if f['i']%3<2 else 40;duration+=ms
   for block in GifImagePlugin.getdata(delta,offset=box[:2],duration=ms,disposal=1):stream.write(block)
   previous=current;peak_box=max(peak_box,(box[2]-box[0])*(box[3]-box[1]))
  stream.write(b';')
 print(f'{out}: {len(frames)} frames, {duration} ms, {out.stat().st_size:,} bytes',flush=True)
 return dict(path='assets/activity/'+out.name,frames=len(frames),durationMs=duration,bytes=out.stat().st_size,averageFps=len(frames)/(duration/1000),largestDeltaPixels=peak_box)

if __name__=='__main__':
 output=sys.argv[1] if len(sys.argv)>1 else 'assets/activity';results=[]
 for kind in ['desktop','mobile']:
  for theme in THEMES:results.append(render(kind,theme,output))
 Path(output,'animation-audit.json').write_text(json.dumps(results,indent=2)+'\n')
