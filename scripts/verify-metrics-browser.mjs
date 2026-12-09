import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve,extname} from 'node:path';
import {chromium} from './runtime-playwright.mjs';
const root=resolve('.'),results=[];await mkdir('.cache/fluid-metrics/videos',{recursive:true});
await writeFile('.cache/fluid-metrics/blank.html','<!doctype html><html><body></body></html>');
const server=createServer(async(req,res)=>{
 try{const file=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+'/'))throw Error('Invalid path');const body=await readFile(file);res.writeHead(200,{'Content-Type':{'.gif':'image/gif','.svg':'image/svg+xml','.html':'text/html'}[extname(file)]||'text/plain'});res.end(body);}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
try{
 for(const kind of ['streak','stats','languages'])for(const mobile of [false,true])for(const theme of ['light','dark']){
  const name=`${kind}-${mobile?'mobile-':''}${theme}`,page=await browser.newPage({viewport:{width:mobile?640:1200,height:700},colorScheme:theme});
  await page.goto(`${origin}/assets/activity/${name}.svg`);
  const geometry=await page.evaluate(()=>{
   const svg=document.querySelector('svg'),w=svg.viewBox.baseVal.width,h=svg.viewBox.baseVal.height;
   const boxes=[...svg.querySelectorAll('g[data-font],g[data-counter]')].map(e=>{const b=e.getBBox();return {text:e.getAttribute('aria-label'),x:b.x,y:b.y,width:b.width,height:b.height};});
   const clipped=boxes.filter(b=>b.x<8||b.y<8||b.x+b.width>w-8||b.y+b.height>h-8);
   const overlaps=[];for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];if(Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)>1&&Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)>1)overlaps.push([a.text,b.text]);}
   return {clipped,overlaps};
  });
  await page.goto(`${origin}/.cache/fluid-metrics/blank.html`);
  const dest=`${kind}-animated-${mobile?'mobile-':''}${theme}.gif`,url=`${origin}/assets/activity/${dest}`;
  await page.setContent(`<style>body{margin:0}img{display:block;width:100%}</style><img src="${url}">`);await page.locator('img').evaluate(i=>i.decode());
  const first=await page.screenshot();await page.waitForTimeout(550);const mid=await page.screenshot();await page.waitForTimeout(2450);const final=await page.screenshot();await page.waitForTimeout(1100);const hold=await page.screenshot();
  await page.screenshot({path:`.cache/fluid-metrics/${name}-settled.png`});
  // Observe local reload/navigation without assuming GitHub's proxy behaves the same.
  await page.goto(url);const reload=await page.screenshot();await page.goto('about:blank');await page.goto(url);const revisit=await page.screenshot();
  const result={name,passed:geometry.clipped.length===0&&geometry.overlaps.length===0&&!first.equals(mid)&&final.equals(hold),...geometry,visibleMotion:!first.equals(mid),heldAfterFourSeconds:final.equals(hold),localNavigationRestarted:!reload.equals(final),localRevisitRestarted:!revisit.equals(final)};results.push(result);console.log(`${result.passed?'PASS':'FAIL'} ${name} ${JSON.stringify(geometry)}`);await page.close();
 }
 const context=await browser.newContext({viewport:{width:1200,height:700},recordVideo:{dir:'.cache/fluid-metrics/videos',size:{width:1200,height:700}}});
 const page=await context.newPage();await page.goto(`${origin}/assets/activity/streak-animated-dark.gif`);await page.waitForTimeout(3300);const video=page.video();await context.close();await video.saveAs('.cache/fluid-metrics/streak-playback.webm');
}finally{await browser.close();server.close();}
await writeFile('docs/validation/fluid-metrics-browser.json',JSON.stringify({environment:'Local Chromium, desktop and mobile viewport emulation; not hosted GitHub or physical devices',results},null,2)+'\n');
if(results.some(r=>!r.passed))process.exitCode=1;
