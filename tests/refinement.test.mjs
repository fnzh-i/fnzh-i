import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {activityPaths,withActivityBase,prepareActivation,generatedBase,relativeBase} from '../scripts/activity-links.mjs';
import {recordGeneration,reusableAnimation} from '../scripts/activity-cache.mjs';
import {counterProxyUrls} from '../scripts/preview-media.mjs';
test('technology geometry, transparency, monochrome fills, and authentic paths',()=>execFileSync('python3',['-B','tests/technology.test.py'],{stdio:'pipe'}));
test('every verified skill remains represented once in the catalogue or supplementary text',async()=>{
 const catalog=JSON.parse(await readFile('assets/technology/catalog.json','utf8')),labels=catalog.flatMap(c=>[...c.items.map(i=>i[1]),...c.supplementary]);
 for(const name of ['React','TypeScript','Next.js','JavaScript','Tailwind CSS','HTML','CSS','Bootstrap','Laravel','PHP','Node.js','Express','Python','Socket.IO','C++','Swift','SwiftUI','SwiftData','Kotlin','Java','Android Studio','MySQL','PostgreSQL','Docker','Firebase','Supabase','Linux','AWS','Git','Postman','Figma','n8n','Claude Code','Codex','Cursor'])assert.equal(labels.filter(x=>x===name).length,1,name);
});
test('README removes duplicate status/lists and keeps a single compact live counter',async()=>{
 const readme=await readFile('README.md','utf8');assert.ok(!readme.includes('STATUS: BETWEEN DEPLOYMENTS.'));assert.ok(!readme.includes('**Status:**'));assert.ok(!readme.includes('Also used across the existing toolkit'));
 const section=readme.split('## 03 / TECHNICAL CAPABILITIES')[1].split('## 04 /')[0];assert.ok(!section.includes('React, TypeScript, Next.js, Tailwind CSS, JavaScript, HTML, CSS.'));
 const images=[...readme.matchAll(/<img\b[^>]*>/g)].filter(m=>m[0].includes('komarev.com'));assert.equal(images.length,1);assert.ok(images[0][0].includes('height="15"'));assert.ok(!images[0][0].includes('width='));
 const src=images[0][0].match(/src="([^"]+)"/)[1].replaceAll('&amp;','&'),url=new URL(src);assert.equal(url.searchParams.get('username'),'fnzh-i');assert.equal(url.searchParams.get('label'),'VIEWS');assert.equal(url.searchParams.has('base'),false);
});
test('activity URL conversion handles all variants, preserves other links, and is idempotent',()=>{
 const input='<img src="assets/activity/stats-light.svg"><source srcset="assets/activity/bit-explorer-mobile-dark.gif"> [static](assets/activity/bit-explorer-static-light.svg) <img src="assets/projects/notako.webp">';
 const updated=withActivityBase(input,generatedBase);assert.equal(activityPaths(updated).length,3);assert.equal(withActivityBase(updated,generatedBase),updated);assert.ok(updated.includes('src="assets/projects/notako.webp"'));assert.equal(withActivityBase(updated,relativeBase),input);
});
test('activation refuses missing remote assets and never fabricates a ready state',async()=>{
 const input='<img src="assets/activity/stats-light.svg">';
 await assert.rejects(prepareActivation(input,{fetcher:async()=>new Response('',{status:404})}),/not ready/);
 const result=await prepareActivation(input,{fetcher:async url=>{assert.ok(url.startsWith(generatedBase));return new Response('');}});assert.equal(result.config.activityBase,generatedBase);assert.equal(result.verified,1);
});
test('README regeneration preserves configured generated-branch references',async()=>{
 await mkdir('.cache/tests',{recursive:true});const config='.cache/tests/activated-config.json',output='.cache/tests/README.activated.md';await writeFile(config,JSON.stringify({activityBase:generatedBase}));
 execFileSync('python3',['-B','scripts/write-readme.py','--config',config,'--output',output]);const regenerated=await readFile(output,'utf8');assert.ok(regenerated.includes(`src="${generatedBase}streak-animated-light.gif"`));assert.ok(regenerated.includes(`srcset="${generatedBase}streak-light.svg"`));assert.ok(regenerated.includes('src="assets/projects/notako-showcase.webp"'));assert.equal(withActivityBase(regenerated,generatedBase),regenerated);
});
test('unchanged animation cache is reused but changed or missing outputs invalidate it',async()=>{
 const dir='.cache/tests/animation-cache';await mkdir(dir,{recursive:true});const names=['bit-explorer-light.gif','bit-explorer-dark.gif','bit-explorer-mobile-light.gif','bit-explorer-mobile-dark.gif','consumption.json','animation-audit.json'];
 try{for(const name of names)await writeFile(`${dir}/${name}`,'test fixture');await recordGeneration(dir,'fixture-key');assert.equal(await reusableAnimation(dir,'fixture-key'),true);assert.equal(await reusableAnimation(dir,'changed-key'),false);await writeFile(`${dir}/${names[0]}`,'changed fixture');assert.equal(await reusableAnimation(dir,'fixture-key'),false);}
 finally{await rm(dir,{recursive:true,force:true});}
});
test('preview caching recognizes both theme counter proxies without intercepting activity images',()=>{
 const html='<source srcset="https://camo.githubusercontent.com/dark" data-canonical-src="https://komarev.com/ghpvc/?username=fnzh-i&amp;color=7893FF"><img src="https://camo.githubusercontent.com/light" alt="GitHub profile views" data-canonical-src="https://komarev.com/ghpvc/?username=fnzh-i"><img src="https://camo.githubusercontent.com/activity" data-canonical-src="https://raw.githubusercontent.com/fnzh-i/fnzh-i/profile-assets/assets/activity/stats-light.svg">';
 assert.deepEqual([...counterProxyUrls(html)],['https://camo.githubusercontent.com/dark','https://camo.githubusercontent.com/light']);
});
