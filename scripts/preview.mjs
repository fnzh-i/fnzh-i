// Render GitHub's sanitized Markdown response locally; never publishes a profile.
import { readFile,writeFile,copyFile,mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve,extname } from 'node:path';
import { chromium } from './runtime-playwright.mjs';
const root=resolve('.');await mkdir('previews',{recursive:true});
const html=await readFile('.cache/readme.github.html','utf8');
await copyFile('.cache/github-markdown.css','previews/github-markdown.css');
await writeFile('previews/readme.html',`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>FN.SH — GitHub Markdown API preview</title><link rel="stylesheet" href="previews/github-markdown.css"><style>body{margin:0;background:#fff}.markdown-body{box-sizing:border-box;max-width:1012px;margin:0 auto;padding:40px;border:1px solid #d1d9e0}img{height:auto}@media(prefers-color-scheme:dark){body{background:#0d1117}.markdown-body{border-color:#30363d}}@media(max-width:600px){.markdown-body{padding:16px;border:0}}</style></head><body><article class="markdown-body">${html}</article></body></html>`);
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
 for(const theme of ['light','dark'])for(const size of [{name:'desktop',width:1280},{name:'mobile',width:390},{name:'narrow',width:320}]) {
  const mobile=size.width<=600;
  const page=await browser.newPage({viewport:{width:size.width,height:900},colorScheme:theme,reducedMotion:'no-preference',deviceScaleFactor:1});
  let counterIntercepted=0;
  // Use the single approved counter response in all previews; no repeated hits.
  for(const pattern of ['https://komarev.com/**','https://camo.githubusercontent.com/**'])await page.route(pattern,async route=>{
   counterIntercepted++;
   let body=await readFile('.cache/profile-views.svg','utf8');
   if(theme==='dark')body=body.replace(/#2345e8/gi,'#91A6FF');
   await route.fulfill({status:200,contentType:'image/svg+xml',body});
  });
  await page.goto(origin+'/previews/readme.html');
  await page.locator('img').evaluateAll(els=>Promise.all(els.map(img=>img.decode().catch(()=>{}))));
  const images=await page.locator('img').evaluateAll(els=>els.map(i=>({src:i.currentSrc.replace(location.origin,''),loaded:i.complete&&i.naturalWidth>0,alt:!!i.alt})));
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  const name=`${theme}-${size.name}`;
  await page.screenshot({path:`previews/${name}.png`,fullPage:true});
  const details=await page.locator('details').count();
  await page.locator('details').evaluateAll(els=>els.forEach(e=>e.open=true));
  await page.screenshot({path:`previews/${name}-expanded.png`,fullPage:true});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>[...document.querySelectorAll('picture img')].every(i=>!i.currentSrc.endsWith('.gif')));
  const still=await page.locator('picture img').evaluateAll(els=>els.map(i=>i.currentSrc.replace(location.origin,'')));
  const themeSelection=images.filter(i=>i.src.startsWith('/assets/')&&!i.src.startsWith('/assets/projects/')).every(i=>i.src.includes('-'+theme+'.'));
  const mobileSelection=images[0].src.includes('-mobile-')===mobile;
  const counterImages=images.filter(i=>i.src.startsWith('https://')).length;
  const passed=images.every(i=>i.loaded&&i.alt)&&!overflow&&details===2&&still.every(s=>!s.endsWith('.gif'))&&themeSelection&&mobileSelection&&counterIntercepted>=1&&counterImages===1;
  results.push({name,passed,overflow,details,themeSelection,mobileSelection,counterIntercepted,counterImages,images,reducedMotionSources:still});
  await page.close();
 }
 // Capture a full-size animation difference through an <img>, not inline SVG.
 const page=await browser.newPage({viewport:{width:1200,height:300}});
 await page.goto(origin+'/assets/activity/bit-explorer-light.gif');
 const first=await page.screenshot();await page.waitForTimeout(800);const next=await page.screenshot();
 results.push({name:'animated-gif-playback',passed:!first.equals(next)});
 // Verify standalone SMIL as an image as well; README uses GIFs regardless.
 await page.goto(origin+'/assets/activity/bit-explorer-light.svg');
 const a=await page.screenshot();await page.waitForTimeout(800);const b=await page.screenshot();
 results.push({name:'animated-svg-local-playback',passed:!a.equals(b)});
 for(const theme of ['light','dark'])for(const mobile of [false,true]){
  await page.setViewportSize({width:mobile?640:1200,height:mobile?600:370});
  await page.goto(`${origin}/assets/activity/streak-${mobile?'mobile-':''}${theme}.svg`);
  await page.screenshot({path:`previews/streak-${mobile?'mobile-':''}${theme}.png`});
  const ring=await page.locator('[data-streak-ring]').evaluate(el=>({thickness:el.getAttribute('stroke-width'),shape:el.tagName,cap:el.getAttribute('stroke-linecap')}));
  results.push({name:`streak-ring-${mobile?'mobile-':''}${theme}`,passed:ring.thickness==='10'&&ring.shape==='path'&&ring.cap==='round',...ring});
 }
 await page.close();
}finally{await browser.close();server.close();}
await writeFile('previews/validation.json',JSON.stringify(results,null,2)+'\n');
for(const r of results)console.log(`${r.passed?'PASS':'FAIL'} ${r.name}`);
if(results.some(r=>!r.passed))process.exitCode=1;
