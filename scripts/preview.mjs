// Render GitHub's sanitized Markdown response locally; never publishes a profile.
import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve,extname } from 'node:path';
import { chromium } from './runtime-playwright.mjs';
import {counterProxyUrls as getCounterProxyUrls} from './preview-media.mjs';
const root=resolve('.');await mkdir('.cache/previews/after',{recursive:true});
const html=await readFile('.cache/readme.github.html','utf8');
const counterProxyUrls=getCounterProxyUrls(html);

await writeFile('.cache/previews/after/readme.html',`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../../../"><title>FN.SH — GitHub Markdown API preview</title><link rel="stylesheet" href="scripts/vendor/github-markdown.css"><style>body{margin:0;background:#fff}.markdown-body{box-sizing:border-box;max-width:1012px;margin:0 auto;padding:40px;border:1px solid #d1d9e0}@media(prefers-color-scheme:dark){body{background:#0d1117}.markdown-body{border-color:#30363d}}@media(max-width:600px){.markdown-body{padding:16px;border:0}}</style></head><body><article class="markdown-body">${html}</article></body></html>`);
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),p=resolve(root,'.'+pathname);
  if(!p.startsWith(root+'/'))throw Error('outside root');
  const bytes=await readFile(p),type={'.svg':'image/svg+xml','.html':'text/html','.css':'text/css','.webp':'image/webp','.gif':'image/gif','.png':'image/png'}[extname(p)]||'text/plain';
  res.writeHead(200,{'Content-Type':type});res.end(bytes);
 }catch{res.writeHead(404);res.end('Not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
const results=[];
try{
 for(const theme of ['light','dark'])for(const size of [{name:'desktop',width:1280},{name:'mobile',width:390},{name:'narrow',width:320},{name:'phone-wide',width:480},{name:'tablet',width:768},{name:'laptop',width:1024},{name:'desktop-wide',width:1440},{name:'wide',width:1920}]) {
  const mobile=size.width<=600;
  const page=await browser.newPage({viewport:{width:size.width,height:900},colorScheme:theme,reducedMotion:'no-preference',deviceScaleFactor:1});
  let counterIntercepted=0;
  // Use the single approved counter response in all previews; no repeated hits.
  for(const pattern of ['https://komarev.com/**','https://camo.githubusercontent.com/**'])await page.route(pattern,async route=>{
   if(route.request().url().startsWith('https://camo.githubusercontent.com/')&&!counterProxyUrls.has(route.request().url()))return route.continue();
   counterIntercepted++;
   let body=await readFile('.cache/profile-views-compact.svg','utf8');
   if(theme==='dark')body=body.replace(/#2345e8/gi,'#7893FF');
   await route.fulfill({status:200,contentType:'image/svg+xml',body});
  });
  await page.goto(origin+'/.cache/previews/after/readme.html');
  await page.locator('img').evaluateAll(els=>Promise.all(els.map(img=>img.decode().catch(()=>{}))));
  const images=await page.locator('img').evaluateAll(els=>els.map(i=>({src:i.currentSrc.replace(location.origin,''),loaded:i.complete&&i.naturalWidth>0,alt:!!i.alt,counter:i.alt.startsWith('GitHub profile views')})));
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  const name=`${theme}-${size.name}`;
  await page.screenshot({path:`.cache/previews/after/${name}.png`,fullPage:true});
  const details=await page.locator('details').count();
  await page.locator('details').evaluateAll(els=>els.forEach(e=>e.open=true));
  await page.screenshot({path:`.cache/previews/after/${name}-expanded.png`,fullPage:true});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>[...document.querySelectorAll('picture img')].every(i=>i.currentSrc&&i.complete&&i.naturalWidth>0&&!i.currentSrc.endsWith('.gif')));
  const still=await page.locator('picture img').evaluateAll(els=>els.map(i=>i.currentSrc.replace(location.origin,'')));
  const themeSelection=images.filter(i=>i.src.startsWith('/assets/')&&!i.src.startsWith('/assets/projects/')).every(i=>i.src.includes('-'+theme+'.'));
  const mobileSelection=images[0].src.includes('-mobile-')===mobile;
  const counterBox=await page.locator('img[alt^="GitHub profile views"]').boundingBox();
  const compactCounter=counterBox.height>=14&&counterBox.height<=16&&counterBox.width<120;
  const tileSizes=await page.locator('img').evaluateAll(els=>els.filter(i=>i.currentSrc.includes('/assets/technology/')).map(i=>({src:i.currentSrc.split('/').at(-1),tilePixels:80*i.getBoundingClientRect().width/i.naturalWidth})));
  const consistentTiles=tileSizes.every(t=>t.tilePixels>=63.5&&t.tilePixels<=80.5)&&Math.max(...tileSizes.map(t=>t.tilePixels))-Math.min(...tileSizes.map(t=>t.tilePixels))<.1;
  const counterImages=images.filter(i=>i.counter).length;
  const fluidSources=images.filter(i=>/\/(streak|stats|languages)-animated-/.test(i.src));
  const reducedFluid=still.filter(s=>/\/assets\/activity\/(streak|stats|languages)-/.test(s));
  const fluidSelection=fluidSources.length===3&&fluidSources.every(i=>i.src.endsWith('.gif')&&i.src.includes('-mobile-')===mobile)&&reducedFluid.length===3&&reducedFluid.every(s=>s.endsWith('.svg'));
  const passed=images.every(i=>i.loaded&&i.alt)&&!overflow&&details===2&&still.every(s=>!s.endsWith('.gif'))&&themeSelection&&mobileSelection&&counterIntercepted>=1&&counterImages===1&&compactCounter&&consistentTiles&&fluidSelection;
  results.push({name,passed,overflow,details,themeSelection,mobileSelection,fluidSelection,counterIntercepted,counterImages,compactCounter,counterBox,consistentTiles,tileSizes,images,reducedMotionSources:still});
  await page.close();
 }
 // Capture a full-size animation difference through an <img>, not inline SVG.
 const page=await browser.newPage({viewport:{width:1200,height:300}});
 const catalogue=JSON.parse(await readFile('assets/technology/catalog.json','utf8'));
 for(const theme of ['light','dark'])for(const variant of ['', 'mobile-', 'mobile-wide-'])for(const category of catalogue){
  const source=await readFile(`assets/technology/${category.slug}-${variant}${theme}.svg`,'utf8');
  await page.setContent('<style>html,body{margin:0;background:transparent}svg{display:block}</style>'+source);
  const box=await page.locator('svg').first().boundingBox();await page.setViewportSize({width:Math.ceil(box.width),height:Math.ceil(box.height)});
  await page.screenshot({path:`.cache/previews/after/technology-${category.slug}-${variant}${theme}.png`,omitBackground:true});
 }
 await page.setViewportSize({width:1200,height:320});
 await page.goto(origin+'/assets/activity/bit-explorer-light.gif');
 const first=await page.screenshot();await page.waitForTimeout(800);const next=await page.screenshot();
 results.push({name:'animated-gif-playback',passed:!first.equals(next)});
 // Verify standalone SMIL as an image as well; README uses GIFs regardless.
 await page.goto(origin+'/.cache/intermediate/activity/bit-explorer-light.svg');
 const a=await page.screenshot();await page.waitForTimeout(800);const b=await page.screenshot();
 results.push({name:'animated-svg-local-playback',passed:!a.equals(b)});
 for(const theme of ['light','dark'])for(const mobile of [false,true]){
  await page.setViewportSize({width:mobile?640:1200,height:mobile?600:370});
  await page.goto(`${origin}/assets/activity/streak-${mobile?'mobile-':''}${theme}.svg`);
  await page.screenshot({path:`.cache/previews/after/streak-${mobile?'mobile-':''}${theme}.png`});
  const ring=await page.locator('[data-streak-ring]').evaluate(el=>({thickness:el.getAttribute('stroke-width'),shape:el.tagName,cap:el.getAttribute('stroke-linecap')}));
  results.push({name:`streak-ring-${mobile?'mobile-':''}${theme}`,passed:ring.thickness==='10'&&ring.shape==='path'&&ring.cap==='round',...ring});
 }
 await page.close();
}finally{await browser.close();server.close();}
await writeFile('docs/validation/refinement-browser.json',JSON.stringify(results,null,2)+'\n');
for(const r of results)console.log(`${r.passed?'PASS':'FAIL'} ${r.name}`);
if(results.some(r=>!r.passed))process.exitCode=1;
