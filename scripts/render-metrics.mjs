// Browser is build-time only: masks and outlined glyphs become self-contained GIF pixels.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {streakCard,statisticsCard,languagesCard} from './activity-cards.mjs';
import {fluidMetricsConfig as config} from './fluid-metrics.mjs';
import {metricsBitFrames,streakExpression} from './metrics-bit.mjs';
const renderers={streak:streakCard,stats:statisticsCard,languages:languagesCard};
const sources=['scripts/render-metrics.mjs','scripts/encode-metrics.py','scripts/fluid-metrics.mjs','scripts/metrics-bit.mjs','scripts/activity-cards.mjs','scripts/vendor/nunito-black-glyphs.json','scripts/design.mjs','scripts/vendor/bit-engine.ts','scripts/bit-consumption.mjs','scripts/export-explorer.mjs','scripts/requirements.txt'];
const digest=b=>createHash('sha256').update(b).digest('hex');
export async function renderMetrics(output,{force=false}={}){
 const snapshot=JSON.parse(await readFile(join(output,'snapshot.json'),'utf8'));
 const fingerprint=digest(JSON.stringify({snapshot,sources:await Promise.all(sources.map(async p=>[p,digest(await readFile(p))]))}));
 try{
  const record=JSON.parse(await readFile(join(output,'metrics-animation.json'),'utf8'));
  if(!force&&record.fingerprint===fingerprint&&record.assets.length===12){
   for(const asset of record.assets)if(digest(await readFile(join(output,asset.name)))!==asset.sha256)throw Error('Changed metrics output');
   console.log('Unchanged fluid metrics; reusing verified single-play GIFs.');return;
  }
 }catch{}
 const {chromium}=await import('./runtime-playwright.mjs');
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
 const cache='.cache/fluid-metrics';await mkdir(cache,{recursive:true});const assets=[];
 try{
  for(const [kind,render] of Object.entries(renderers)){
   const bit=metricsBitFrames(kind==='streak'?streakExpression(snapshot):'coding');
   for(const mobile of [false,true])for(const theme of ['light','dark']){
    const name=`${kind}-animated-${mobile?'mobile-':''}${theme}`,directory=join(cache,name);await mkdir(directory,{recursive:true});
    const final=render(snapshot,theme,mobile,{bitFrame:bit.at(-1)}),w=mobile?640:1200,h=Number(final.match(/height="(\d+)"/)[1]);
    const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
    await page.setContent('<style>html,body{margin:0}svg{display:block}</style>'+final);
    // Sample the same vector renderer used for the static alternatives.
    for(let i=0;i<=config.durationMs/1000*config.fps;i++){
     const svg=render(snapshot,theme,mobile,{time:i/config.fps*1000,bitFrame:bit[i]});
     await page.evaluate(svg=>{
      const next=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement;
      document.querySelector('svg').replaceWith(document.importNode(next,true));
     },svg);
     await page.screenshot({path:join(directory,`${String(i).padStart(3,'0')}.png`),omitBackground:true});
     if([0,9,24,45,75].includes(i))await writeFile(join(directory,`sample-${i}.svg`),svg);
    }
    await page.close();
    const dest=join(output,name+'.gif');
    execFileSync('python3',['scripts/encode-metrics.py',directory,dest],{stdio:'inherit'});
    const bytes=await readFile(dest);assets.push({name:name+'.gif',width:w,height:h,frames:76,durationMs:3500,entranceMs:2500,samplingFps:30,loop:false,bytes:bytes.length,sha256:digest(bytes)});
   }
  }
 }finally{await browser.close();}
 await writeFile(join(output,'metrics-animation.json'),JSON.stringify({schemaVersion:1,font:'Nunito Black 900 / SIL OFL 1.1',snapshotHash:digest(JSON.stringify(snapshot)),fingerprint,config,assets},null,2)+'\n');
}
if(process.argv[1]===fileURLToPath(import.meta.url))await renderMetrics(process.argv[2]||'assets/activity',{force:process.argv.includes('--force')});
