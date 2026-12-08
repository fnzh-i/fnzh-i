// Rasterize the original numeric spring rig to optimized, script-free GIF frames.
// node scripts/render-motion.mjs [absolute path to playwright's index.mjs]
import { chromium } from './runtime-playwright.mjs';
import { mkdir,writeFile,readFile,rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { poseFor,flatten,path,POSE,Springs } from './vendor/bit-engine.ts';
import { BitJump } from './vendor/bitJump.ts';
import { themes,svg,bit } from './design.mjs';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
const page=await browser.newPage({viewport:{width:1200,height:300},deviceScaleFactor:1});
const snapshot=JSON.parse(await readFile('assets/activity/snapshot.json','utf8'));
const fps=20,dt=1/fps;
function visual(theme,v,gaze=[0,0],blink=1,move=null,time=0) {
  const t=themes[theme],asleep=v[POSE.dim]<.3;
  const sx=move?.scaleX??1,sy=move?.scaleY??1,lift=(move?.lift??0)+v[POSE.lift],tilt=(move?.tilt??0)+v[POSE.tilt];
  const eyes=[0,1].map(i=>{let o=i*18;return `<path d="${path(v.slice(o,o+8))}" stroke-width="${v[o+8]}"/><path d="${path(v.slice(o+9,o+17))}" stroke-width="6" opacity="${Math.max(0,Math.min(1,v[o+17]))}"/>`;}).join('');
  return `<g transform="translate(0 ${lift}) translate(70 70) rotate(${tilt}) scale(${sx/Math.sqrt(v[POSE.scale])} ${sy*v[POSE.scale]}) translate(-70 -70)"><rect x="20" y="20" width="100" height="100" rx="22" fill="${t.fg}"/><g transform="translate(${gaze[0]} ${70+gaze[1]}) scale(1 ${blink}) translate(0 -70)" fill="none" stroke="${t.bg}" stroke-linecap="round">${eyes}</g></g>${asleep?`<text x="76" y="24" fill="${t.muted}" font-family="monospace" font-size="14">Zzz...</text>`:`<circle cx="${120+(move?.dotX??0)}" cy="${20+Math.sin(time*1.9)*1.5+(move?.dotFollow??lift*.18)+(move?.dotY??0)}" r="${7*v[POSE.dot]}" fill="${theme==='dark'?'#7893FF':t.accent}"/>`}`;
}
async function frames(name,theme,seconds,sample,w,h) {
 const folder=`.cache/frames/${name}-${theme}`;await mkdir(folder,{recursive:true});
 await page.setViewportSize({width:w,height:h});
 await page.setContent('<style>html,body{margin:0;overflow:hidden}svg{display:block}</style><main></main>');
 for(let i=0;i<seconds*fps;i++){
  const body=sample(i*dt,i);
  await page.locator('main').evaluate((el,html)=>el.innerHTML=html,body);
  await page.screenshot({path:`${folder}/${String(i).padStart(4,'0')}.png`});
 }
 const output=name==='contributions'?`assets/activity/contributions-${theme}.gif`:`assets/bit/${name}-${theme}.gif`;
 execFileSync('python3',['scripts/encode-gif.py',folder,output,String(1000/fps)]);
 await rm(folder,{recursive:true,force:true});console.log(output);
}
try {
for(const theme of Object.keys(themes)) {
 for(const name of process.argv.includes('--activity-only')?[]:['idle','coding','happy','winking','sleeping','companion']) {
  const seconds=name==='companion'?14:4.2,expression=name==='winking'?'wink':name;
  const state=time=>name!=='companion'?expression:time<3?'idle':time<5?'curious':time<8?'coding':time<9.2?'happy':time<10.2?'wink':'idle';
  const springs=new Springs(flatten(poseFor(state(0)))),gaze=new Springs([0,0]),dotMotion=new Springs([0]);
  // Warm periodic channels to their stable loop to avoid a startup snap.
  for(let i=0;i<seconds*fps*3;i++)springs.step(flatten(poseFor(state((i/fps)%seconds))),dt);
  await frames(name,theme,seconds,(time)=>{
   const target=flatten(poseFor(state(time)));
   const fade=Math.min(1,time/.5,(seconds-time)/.5);
   target[POSE.scale]*=1+Math.sin(time*(state(time)==='sleeping'?1.3:1.7))*.006*fade;
   target[POSE.dot]+=Math.sin(time*2.1)*.025*fade;
   if(state(time)!=='sleeping')target[POSE.lift]-=(1-Math.cos(time*Math.PI*2/4.2))*fade;
   const v=springs.step(target,dt),g=gaze.step(state(time)==='curious'?[2.5,-1]:[0,0],dt,220,28);
   const b=[3.35,7.8,12.2].map(at=>time-at).find(age=>age>=0&&age<.17),blink=state(time)==='sleeping'||b===undefined?1:1-Math.sin(b/.17*Math.PI)*.94;
   const follow=dotMotion.step([v[POSE.lift]*.18],dt,100,17)[0];
   return svg(196,196,`BIT / ${name}`,`<rect width="196" height="196" fill="${themes[theme].bg}"/><g transform="translate(28 28)">${visual(theme,v,g,blink,{dotFollow:follow},time)}</g>`);
  },196,196);
  // Static accessible/reduced-motion alternative for every exported activity.
  const p=flatten(poseFor(name==='companion'?'idle':expression));
  await writeFile(`assets/bit/${name}-${theme}.svg`,svg(140,140,`BIT / ${name}`,visual(theme,p)));
 }
}
} finally {await browser.close();}
