import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {themes,svg,escape} from './design.mjs';
import {animationStates} from './bit-consumption.mjs';
import {explorerStatic,updated} from './activity-cards.mjs';
import {path,POSE} from './vendor/bit-engine.ts';

const round=x=>Number(x.toFixed(3));
export function mouthPath(v){const rx=v[43],ry=v[44],x=70,y=94;return `M${round(x-rx)} ${y} C${round(x-rx)} ${round(y-ry*1.333)} ${round(x+rx)} ${round(y-ry*1.333)} ${round(x+rx)} ${y} C${round(x+rx)} ${round(y+ry*1.333)} ${round(x-rx)} ${round(y+ry*1.333)} ${round(x-rx)} ${y}Z`;}
export function mascotMarkup(theme,f,animate=null){
 const t=themes[theme],v=f.values,r=f.rig,g=f.gaze;
 const anim=(name,get,transform)=>animate?animate(name,get,transform):'';
 const sx=r[0]/Math.sqrt(v[POSE.scale]),sy=r[1]*v[POSE.scale];
 const eyes=[0,1].map(i=>{const o=i*18;return `<path d="${path(v.slice(o,o+8))}" stroke-width="${v[o+8]}">${anim('d',s=>path(s.values.slice(o,o+8)))}${anim('stroke-width',s=>s.values[o+8])}</path><path d="${path(v.slice(o+9,o+17))}" stroke-width="6" opacity="${v[o+17]}">${anim('d',s=>path(s.values.slice(o+9,o+17)))}${anim('opacity',s=>Math.max(0,Math.min(1,s.values[o+17])))}</path>`;}).join('');
 return `<g transform="translate(0 ${v[POSE.lift]+r[2]})">${anim('transform',s=>`0 ${round(s.values[POSE.lift]+s.rig[2])}`,'translate')}<g transform="translate(70 70)"><g transform="rotate(${v[POSE.tilt]+r[3]})">${anim('transform',s=>s.values[POSE.tilt]+s.rig[3],'rotate')}<g transform="scale(${sx} ${sy})">${anim('transform',s=>`${round(s.rig[0]/Math.sqrt(s.values[POSE.scale]))} ${round(s.rig[1]*s.values[POSE.scale])}`,'scale')}<g transform="translate(-70 -70)"><rect x="20" y="20" width="100" height="100" rx="22" fill="${t.fg}"/><g transform="translate(${g[0]} ${70+g[1]})">${anim('transform',s=>`${round(s.gaze[0])} ${round(70+s.gaze[1])}`,'translate')}<g transform="scale(1 ${f.blink})">${anim('transform',s=>`1 ${round(s.blink)}`,'scale')}<g transform="translate(0 -70)" fill="none" stroke="${t.bg}" stroke-linecap="round">${eyes}</g></g></g><path d="${mouthPath(v)}" fill="${t.bg}" opacity="${v[42]}">${anim('d',s=>mouthPath(s.values))}${anim('opacity',s=>Math.max(0,Math.min(1,s.values[42])))}</path></g></g></g></g></g><circle cx="${120+f.dot[0]}" cy="${20+f.dot[1]+f.dot[2]}" r="${7*v[POSE.dot]}" fill="${theme==='dark'?'#7893FF':t.accent}">${anim('cx',s=>120+s.dot[0])}${anim('cy',s=>20+s.dot[1]+s.dot[2])}${anim('r',s=>7*s.values[POSE.dot])}</circle>`;
}
export function explorerSvg(snapshot,theme,states){
 const {layout:l,timeline:tl,frames}=states,t=themes[theme],mobile=l.width<1000,n=frames.length-1;
 // 30 Hz samples preserve retained spring positions/velocities in a script-free SVG.
 const times=frames.map((_,i)=>(i/n).toFixed(7)).join(';');
 const animate=(name,get,transform)=>{
  const values=frames.map(f=>{const v=get(f);return typeof v==='number'?round(v):v;}).join(';');
  return transform?`<animateTransform attributeName="transform" type="${transform}" values="${values}" keyTimes="${times}" dur="${tl.duration}s" repeatCount="indefinite" calcMode="linear"/>`:`<animate attributeName="${name}" values="${values}" keyTimes="${times}" dur="${tl.duration}s" repeatCount="indefinite" calcMode="linear"/>`;
 };
 let base=explorerStatic(snapshot,theme,mobile).replace(/<text\b[^>]*>(?:DISPLAYED CONTRIBUTIONS|Static view|DATA UPDATED)[\s\S]*?<\/text>/g,'').replace('</g></svg>','');
 base=base.replace('BIT.EXE / PROFESSIONALLY HUNGRY','BIT.EXE / SIMULATED CONSUMPTION');
 const fraction=i=>Math.max(0,Math.min(1,i/(tl.frames-1))).toFixed(7);
 for(const e of tl.events){
  const c=l.cells[e.index],p=frames[e.consumeAt],mouth={x:p.x+70*l.scale,y:p.y+94*l.scale};
  const re=new RegExp(`<rect x="${c.x}" y="${c.y}" width="${l.size}" height="${l.size}"[^>]*>[\\s\\S]*?<\\/rect>`);
  const match=base.match(re)?.[0];if(!match)throw Error('Missing daily SVG cell');
  const keys=[0,fraction(e.attractAt),fraction(e.consumeAt),fraction(tl.restoreAt),fraction(tl.restoreAt+12),1].join(';');
  const attr=(name,values)=>`<animate attributeName="${name}" values="${values.join(';')}" keyTimes="${keys}" dur="${tl.duration}s" repeatCount="indefinite"/>`;
  base=base.replace(re,`<rect x="${c.x}" y="${c.y}" width="${l.size}" height="${l.size}" rx="2" fill="${t.heat[0]}" stroke="${t.border}" stroke-width=".5"/>`+match.replace('</rect>',attr('x',[c.x,c.x,mouth.x,mouth.x,c.x,c.x])+attr('y',[c.y,c.y,mouth.y,mouth.y,c.y,c.y])+attr('width',[l.size,l.size,0,0,l.size,l.size])+attr('height',[l.size,l.size,0,0,l.size,l.size])+attr('opacity',[1,1,0,0,1,1])+'</rect>'));
 }
 const progress=[{at:0,end:tl.events[0]?.consumeAt??tl.restoreAt,total:0,cleared:0},...tl.events.map((e,i)=>({at:e.consumeAt,end:tl.events[i+1]?.consumeAt??tl.restoreAt,total:e.total,cleared:e.cleared})),{at:tl.restoreAt,end:tl.frames-1,total:0,cleared:0}];
 for(const p of progress){
  const a=fraction(p.at),b=fraction(p.end),keys=p.at===0?`0;${b};1`:`0;${a};${b};1`,values=p.at===0?'1;0;0':'0;1;0;0';
  const opacity=`<animate attributeName="opacity" values="${values}" keyTimes="${keys}" calcMode="discrete" dur="${tl.duration}s" repeatCount="indefinite"/>`;
  base+=`<g opacity="${p.at===0?1:0}" font-family="monospace" font-size="${mobile?15:16}" fill="${t.fg}">${opacity}<text x="${mobile?24:36}" y="${mobile?195:269}">CONTRIBUTIONS CONSUMED: ${String(p.total).padStart(4,'0')}</text><text x="${mobile?24:710}" y="${mobile?219:269}">ACTIVE DAYS CLEARED: ${String(p.cleared).padStart(3,'0')} / ${tl.activeDays}</text></g>`;
 }
 base+=`<g transform="translate(${frames[0].x} ${frames[0].y})">${animate('transform',s=>`${round(s.x)} ${round(s.y)}`,'translate')}<g transform="scale(${l.scale})">${mascotMarkup(theme,frames[0],animate)}</g></g>`;
 const statusAt=[{at:0,text:'BIT: Initializing appetite...'},{at:24,text:tl.activeDays?'BIT: Professionally hungry.':'BIT: Nothing to eat here.'},...tl.milestones.map(m=>({at:tl.events[m.event].consumeAt,text:m.fraction===1?'BIT: All contributions successfully digested.':`BIT: ${m.fraction*100}% digested. Still hungry.`})),{at:tl.restoreAt,text:'BIT: Initializing appetite...'}];
 for(let i=0;i<statusAt.length;i++){
  const p=statusAt[i],end=statusAt[i+1]?.at??tl.frames-1,a=fraction(p.at),b=fraction(end),keys=p.at===0?`0;${b};1`:`0;${a};${b};1`;
  base+=`<text x="${mobile?24:36}" y="${mobile?246:296}" font-family="monospace" font-size="${mobile?12:13}" fill="${t.accent}" opacity="${p.at===0?1:0}">${escape(p.text)}<animate attributeName="opacity" values="${p.at===0?'1;0;0':'0;1;0;0'}" keyTimes="${keys}" calcMode="discrete" dur="${tl.duration}s" repeatCount="indefinite"/></text>`;
 }
 base+=`<text x="${mobile?24:760}" y="${mobile?270:296}" font-family="monospace" font-size="${mobile?10:11}" fill="${t.muted}">DATA UPDATED: ${escape(updated(snapshot))}</text></g></svg>`;
 return base;
}
export async function exportExplorer(output='assets/activity'){
 const snapshot=JSON.parse(await readFile(join(output,'snapshot.json'),'utf8'));await mkdir('.cache/animation',{recursive:true});await mkdir('.cache/intermediate/activity',{recursive:true});
 let canonicalReceipt;
 for(const mobile of [false,true]){
  const states=animationStates(snapshot.days,{mobile}),suffix=mobile?'mobile':'desktop';
  await writeFile(`.cache/animation/${suffix}.json`,JSON.stringify({...states,snapshot:{fetchedAt:snapshot.fetchedAt}}));
  for(const theme of Object.keys(themes))await writeFile(join('.cache/intermediate/activity',`bit-explorer-${mobile?'mobile-':''}${theme}.svg`),explorerSvg(snapshot,theme,states));
  const {timeline:tl}=states;
  const receipt=JSON.stringify({fps:tl.fps,duration:tl.duration,frames:tl.frames,activeDays:tl.activeDays,total:tl.total,completeAt:tl.completeAt,restoreAt:tl.restoreAt,route:tl.events.map(({date,count,consumeAt,total,cleared})=>({date,count,consumeAt,total,cleared})),milestones:tl.milestones},null,2)+'\n';
  if(canonicalReceipt&&receipt!==canonicalReceipt)throw Error('Viewport timelines diverged; shared consumption receipt would be inaccurate');
  if(!canonicalReceipt){await writeFile(join(output,'consumption.json'),receipt);canonicalReceipt=receipt;}
  console.log(`BIT ${suffix}: ${tl.activeDays} active days, ${tl.total} contributions, ${tl.duration.toFixed(2)}s at ${tl.fps} samples/s.`);
 }
}
if(process.argv[1]===fileURLToPath(import.meta.url))exportExplorer(process.env.PROFILE_ACTIVITY_OUTPUT||'assets/activity');
