import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {chromium} from './runtime-playwright.mjs';
import {expressionFor,eatingExpressions,FPS} from './bit-consumption.mjs';
import {Springs,POSE} from './vendor/bit-engine.ts';
import {mascotMarkup} from './export-explorer.mjs';
import {themes,svg,escape} from './design.mjs';
const round=x=>Number(x.toFixed(4));
function states(name,seconds){
 const sequence=time=>name==='footer'?'sleeping':name==='eating'?eatingExpressions[Math.min(7,Math.floor(time/seconds*8))]:time<3?'idle':time<5?'curious':time<8?'coding':time<9?'happy':time<10?'wink':'idle';
 const springs=new Springs(expressionFor(sequence(0))),gaze=new Springs([0,0]),dot=new Springs([0,0,0]),frames=[];
 for(let i=0;i<seconds*FPS;i++){
  const time=i/FPS,fade=Math.min(1,time/.5,(seconds-time)/.5),e=sequence(time),target=expressionFor(e);
  target[POSE.scale]*=1+Math.sin(time*(e==='sleeping'?1.3:1.7))*.006*fade;
  if(e!=='sleeping')target[POSE.lift]-=(1-Math.cos(time*2*Math.PI/4.2))*fade;
  const v=[...springs.step(target,1/FPS)],g=[...gaze.step(e==='curious'?[2.5,-1]:[0,0],1/FPS,220,28)],d=[...dot.step([0,Math.sin(time*1.9)*1.5*fade,v[POSE.lift]*.18],1/FPS,100,17)];
  const b=[3.35,7.8,12.2].map(at=>time-at).find(a=>a>=0&&a<.17),blink=e==='sleeping'||b===undefined?1:1-Math.sin(b/.17*Math.PI)*.94;
  frames.push({values:v,gaze:g,dot:d,rig:[1,1,0,0],blink,expression:e});
 }
 frames[frames.length-1]=structuredClone(frames[0]);return {fps:FPS,duration:seconds,frames};
}
function animMaker(data){
 const times=data.frames.map((_,i)=>(i/(data.frames.length-1)).toFixed(7)).join(';');
 return (name,get,transform)=>{
  const values=data.frames.map(f=>{const v=get(f);return typeof v==='number'?round(v):v;}).join(';');
  return transform?`<animateTransform attributeName="transform" type="${transform}" values="${values}" keyTimes="${times}" dur="${data.duration}s" repeatCount="indefinite"/>`:`<animate attributeName="${name}" values="${values}" keyTimes="${times}" dur="${data.duration}s" repeatCount="indefinite"/>`;
 };
}
await mkdir('.cache/branding',{recursive:true});
for(const family of ['branding','bit'])await mkdir(`.cache/intermediate/${family}`,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
try{
 for(const name of ['header','footer','eating']){
  const data=states(name,name==='header'?14:name==='footer'?6.3:5.6);
  await writeFile(`.cache/branding/${name}-frames.json`,JSON.stringify(data));
  for(const theme of Object.keys(themes)){
   if(name==='eating'){
    const base=svg(240,268,'BIT eating expression reference',`<rect width="240" height="268" fill="${themes[theme].bg}"/><g data-bit="true" transform="translate(50 25) scale(1)"></g><text x="24" y="246" fill="${themes[theme].muted}" font-family="monospace" font-size="12">EATING / RIG REFERENCE</text>`);
    const page=await browser.newPage({viewport:{width:240,height:268}});await page.setContent('<style>html,body{margin:0}svg{display:block}</style>'+base);await page.screenshot({path:`.cache/branding/eating-${theme}.png`});await page.close();
    const animated=base.replace('<g data-bit="true" transform="translate(50 25) scale(1)"></g>',`<g transform="translate(50 25)">${mascotMarkup(theme,data.frames[0],animMaker(data))}</g>`);
    await writeFile(`.cache/intermediate/bit/eating-reference-${theme}.svg`,animated);continue;
   }
   for(const mobile of name==='header'?[false,true]:[false]){
    const source=`${name}${mobile?'-mobile':''}-${theme}`,dest=`${name}-animated${mobile?'-mobile':''}-${theme}`;
    const content=await readFile(`assets/branding/${source}.svg`,'utf8'),page=await browser.newPage();
    await page.setContent('<style>html,body{margin:0}svg{display:block}</style>'+content);
    const rig=page.locator('[data-bit]');await rig.evaluate(el=>el.innerHTML='');
    const {width,height}=await page.locator('svg').boundingBox();await page.setViewportSize({width:Math.ceil(width),height:Math.ceil(height)});
    await page.screenshot({path:`.cache/branding/${source}.png`});
    // Replace via DOM to retain correctly balanced outlined typography groups.
    await rig.evaluate((el,html)=>el.innerHTML=html,mascotMarkup(theme,data.frames[0],animMaker(data)));
    await writeFile(`.cache/intermediate/branding/${dest}.svg`,await page.locator('svg').evaluate(el=>el.outerHTML)+'\n');await page.close();
   }
  }
 }
 // Static full expression library: preserve the 140x140 master canvas.
 for(const theme of Object.keys(themes))for(const expression of ['idle','curious','coding','focused','happy','excited','proud','wink','surprised','confused','sleepy','sleeping',...eatingExpressions]){
  const f={values:expressionFor(expression),rig:[1,1,0,0],gaze:[0,0],dot:[0,0,0],blink:1};
  await writeFile(`assets/bit/expression-${expression}-${theme}.svg`,svg(140,140,`BIT / ${expression}`,mascotMarkup(theme,f)));
 }
}finally{await browser.close();}
