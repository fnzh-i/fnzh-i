import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {generate} from '../scripts/generate-activity.mjs';
import {streakDetails,qualifyingRepos,languageDistribution,displayLanguages,paginate,request,fetchSnapshot,validateDays,digest} from '../scripts/github-data.mjs';
const days=(counts,start='2024-02-27')=>counts.map((count,i)=>({date:new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10),count,level:count?1:0}));
const repo=(id,name,more={})=>({id,name,full_name:'fnzh-i/'+name,owner:{login:'fnzh-i'},private:false,visibility:'public',fork:false,archived:false,...more});
test('streak dates span leap day; a truly stale streak is not current',()=>{
 const r=streakDetails(days([1,1,1,0]));assert.deepEqual(r.current,{days:3,startDate:'2024-02-27',endDate:'2024-02-29'});assert.equal(r.longest.days,3);
 assert.equal(streakDetails(days([1,1,1,0]),'2024-03-03').current.days,0);
});
test('one empty current day is tolerated, two empty days end the streak',()=>{
 assert.equal(streakDetails(days([1,1,0])).current.days,2);
 assert.equal(streakDetails(days([1,1,0,0])).current.days,0);
});
test('calendar validation rejects invalid dates, gaps, negative and fractional counts',()=>{
 for(const input of [[{date:'2024-02-30',count:1,level:1}],days([1,-1]),days([1,.5]),[days([1])[0],days([1,1,1])[2]]])assert.throws(()=>validateDays(input));
});
test('repository inclusion excludes forks and profile; includes archived originals',()=>{
 const r=[repo(1,'fnzh-i'),repo(2,'fork',{fork:true}),repo(3,'old',{archived:true})];assert.deepEqual(qualifyingRepos(r).map(x=>x.name),['old']);
 assert.throws(()=>qualifyingRepos([repo(1,'a'),repo(1,'b')]),/duplicate/);
 assert.throws(()=>qualifyingRepos([repo(1,'a',{private:true})]),/privacy/);
 assert.throws(()=>qualifyingRepos([repo(1,'../private')]),/privacy/);
});
test('language aggregation uses exact bytes and handles empty repos and Other',()=>{
 const r=[repo(1,'a'),repo(2,'empty'),repo(3,'fork',{fork:true}),repo(4,'fnzh-i')];
 const d=languageDistribution(r,{'fnzh-i/a':{TypeScript:200,PHP:100,Python:50,CSS:10},'fnzh-i/empty':{}});
 assert.equal(d.totalBytes,360);assert.equal(d.items[0].bytes,200);
 const rows=displayLanguages(d,2);assert.equal(rows.at(-1).name,'Other');assert.equal(rows.at(-1).bytes,60);
 assert.equal(rows.reduce((s,r)=>s+Math.round(Number(r.labelPercentage)*100),0),10000);
 assert.ok(Math.abs(rows.reduce((s,r)=>s+r.percentage,0)-100)<1e-10);
 assert.throws(()=>languageDistribution(r,{'fnzh-i/a':{TypeScript:200}}),/Missing language/);
});
test('missing language data differs from a genuine zero-byte response',()=>{
 assert.deepEqual(displayLanguages(languageDistribution([repo(1,'a')],{'fnzh-i/a':{}})),[]);
 assert.throws(()=>languageDistribution([repo(1,'a')],{}),/Missing/);
 assert.throws(()=>languageDistribution([repo(1,'a')],{'fnzh-i/a':{Go:-2}}),/Invalid/);
});
test('repository pagination reads all pages and rejects partial payloads',async()=>{
 let calls=0;const r=await paginate('https://api.github.com/example',{get:async url=>{calls++;return new Response(JSON.stringify(new URL(url).searchParams.get('page')==='1'?Array.from({length:100},(_,i)=>i):[100,101]));}});
 assert.equal(r.length,102);assert.equal(calls,2);
 await assert.rejects(paginate('https://api.github.com/example',{get:async()=>new Response('{}')}),/Invalid/);
});
test('transient network/server errors retain bounded 1s/2s backoff',async()=>{
 const waits=[];let calls=0;
 const r=await request('https://example.invalid',{fetcher:async()=>{calls++;if(calls===1)throw Error('secret-network-message');return calls===2?new Response('{}',{status:503}):new Response('{"ok":true}');},wait:async ms=>waits.push(ms)});
 assert.equal(r.status,200);assert.deepEqual(waits,[1000,2000]);
});
test('secondary rate limit uses 60s/120s exponential backoff without headers',async()=>{
 for(const status of [403,429]){
  const waits=[];let calls=0;
  const r=await request('https://api.github.com/search/commits',{fetcher:async()=>++calls<3?new Response('{"message":"You have exceeded a secondary rate limit"}',{status}):new Response('{"ok":true}'),wait:async ms=>waits.push(ms)});
  assert.equal(r.status,200);assert.deepEqual(waits,[60000,120000]);
 }
});
test('secondary rate limit honors Retry-After and grows delay on repeat',async()=>{
 const waits=[];let calls=0;
 await request('https://api.github.com/search/commits',{fetcher:async()=>++calls<3?new Response('{}',{status:403,headers:{'retry-after':'30'}}):new Response('{}'),wait:async ms=>waits.push(ms)});
 assert.deepEqual(waits,[30000,60000]);
});
test('malformed Retry-After is not interpreted as a short valid cooldown',async()=>{
 const waits=[];let calls=0;
 await request('https://api.github.com/search/commits',{fetcher:async()=>++calls===1?new Response('{}',{status:429,headers:{'retry-after':'-1'}}):new Response('{}'),wait:async ms=>waits.push(ms)});
 assert.deepEqual(waits,[60000]);
});
test('primary exhaustion honors reset and Retry-After, never the shorter bound',async()=>{
 const now=1700000000000,waits=[];let calls=0;
 await request('https://api.github.com/search/issues',{clock:()=>now,fetcher:async()=>++calls===1?new Response('{}',{status:403,headers:{'x-ratelimit-remaining':'0','x-ratelimit-reset':String(now/1000+90),'retry-after':'30'}}):new Response('{}'),wait:async ms=>waits.push(ms)});
 assert.deepEqual(waits,[91000]);
});
test('rate-limit waits beyond budget or missing primary reset stop without retry',async()=>{
 for(const headers of [{'retry-after':'3600'},{'x-ratelimit-remaining':'0'}]){
  let calls=0;const waits=[];
  await assert.rejects(request('https://api.github.com/search/commits',{fetcher:async()=>{calls++;return new Response('{}',{status:403,headers});},wait:async ms=>waits.push(ms)}),/later run/);
  assert.equal(calls,1);assert.deepEqual(waits,[]);
 }
 let calls=0;const waits=[];
 await assert.rejects(request('https://api.github.com/search/commits',{clock:()=>0,deadlineMs:50000,fetcher:async()=>{calls++;return new Response('{}',{status:429});},wait:async ms=>waits.push(ms)}),/budget/);
 assert.equal(calls,1);assert.deepEqual(waits,[]);
});
test('unrelated forbidden responses are not retried or logged verbatim',async()=>{
 let calls=0;const waits=[];
 await assert.rejects(request('https://api.github.com/search/commits',{fetcher:async()=>{calls++;return new Response('{"message":"forbidden-private-context-secret"}',{status:403});},wait:async ms=>waits.push(ms)}),e=>e.message.includes('HTTP 403')&&!e.message.includes('secret'));
 assert.equal(calls,1);assert.deepEqual(waits,[]);
});
test('terminal secondary limit prevents all subsequent search queries and redacts response',async()=>{
 const html=await readFile('assets/activity/source-contributions.html','utf8'),queries=[],waits=[],diagnostics=[];
 const fetcher=async url=>{
  const parsed=new URL(url);
  if(parsed.pathname.includes('/contributions'))return new Response(html);
  if(parsed.pathname.endsWith('/repos'))return new Response('[]');
  queries.push(parsed.searchParams.get('q'));
  return new Response('{"message":"You have exceeded a secondary rate limit; private diagnostic token-xyz"}',{status:403});
 };
 await assert.rejects(fetchSnapshot({get:url=>request(url,{fetcher,wait:async ms=>waits.push(ms)}),wait:async()=>{},onDiagnostic:m=>diagnostics.push(m)}),e=>/totalCommits.*HTTP 403.*later run/.test(e.message)&&!e.message.includes('token-xyz'));
 assert.equal(queries.length,3);assert.equal(new Set(queries).size,1);
 assert.deepEqual(waits,[60000,120000]);assert.equal(diagnostics.length,1);assert.ok(!diagnostics[0].includes('token-xyz'));
});
test('successful last primary request with unusable reset stops before next search',async()=>{
 const html=await readFile('assets/activity/source-contributions.html','utf8'),queries=[];
 const get=async url=>{
  const parsed=new URL(url);
  if(parsed.pathname.includes('/contributions'))return new Response(html);
  if(parsed.pathname.endsWith('/repos'))return new Response('[]');
  queries.push(parsed.searchParams.get('q'));
  return new Response('{"total_count":1,"incomplete_results":false,"items":[{}]}',{headers:{'x-ratelimit-remaining':'0'}});
 };
 await assert.rejects(fetchSnapshot({get,wait:async()=>{},onDiagnostic:()=>{}}),/totalPullRequests.*primary rate limit/);
 assert.equal(queries.length,1);
});
test('incomplete/invalid previously valid statistic preserves existing output bytes',async()=>{
 const prior=JSON.parse(await readFile('assets/activity/snapshot.json','utf8'));
 const dir=await mkdtemp(join(tmpdir(),'fnsh-data-guard-'));
 try{
  const good='previous complete generated bytes';
  await writeFile(join(dir,'snapshot.json'),good);
  for(const invalid of [null,-1,NaN]){
   const snapshot={...prior,statistics:{...prior.statistics,totalCommits:invalid}};
   await assert.rejects(generate({output:dir,getSnapshot:async()=>({snapshot,sources:{}})}),/Previously valid public statistic became unavailable \(totalCommits\)/);
   assert.equal(await readFile(join(dir,'snapshot.json'),'utf8'),good);
  }
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('committed language totals and percentages exactly reproduce captured GitHub bytes',async()=>{
 const s=JSON.parse(await readFile('assets/activity/snapshot.json','utf8')),repos=JSON.parse(await readFile('assets/activity/source-repositories.json','utf8')),data=JSON.parse(await readFile('assets/activity/source-languages.json','utf8'));
 assert.deepEqual(s.languages,languageDistribution(repos,data));assert.equal(s.statistics.totalStars,qualifyingRepos(repos).reduce((n,r)=>n+r.stargazers_count,0));
 const searches=JSON.parse(await readFile('assets/activity/source-searches.json','utf8'));
 for(const key of ['totalCommits','totalPullRequests','totalIssues'])if(s.statistics[key]!==null){assert.equal(s.statistics[key],searches[key].total_count);assert.ok(searches[key].query.includes('is:public'));assert.equal(searches[key].incomplete_results,false);}
 if(s.statistics.contributedRepositoriesLastYear!==null)assert.equal(s.statistics.contributedRepositoriesLastYear,new Set(searches.lastYear.repositories).size);
});
test('data hashing is stable and changes when underlying activity changes',()=>{
 assert.equal(digest(days([1,2])),digest(days([1,2])));assert.notEqual(digest(days([1,2])),digest(days([1,3])));
});
test('public contribution HTML never receives an authentication header',async()=>{
 const previous=process.env.GITHUB_TOKEN;process.env.GITHUB_TOKEN='test-token-not-a-credential';let headers;
 try{await request('https://github.com/users/fnzh-i/contributions',{fetcher:async(_url,options)=>{headers=options.headers;return new Response('public fragment');}});assert.equal(headers.Authorization,undefined);}
 finally{if(previous===undefined)delete process.env.GITHUB_TOKEN;else process.env.GITHUB_TOKEN=previous;}
});

test('paced full pagination preserves exact metric definitions and public repo scope',async()=>{
 const html=await readFile('assets/activity/source-contributions.html','utf8'),queries=[],waits=[],diagnostics=[];
 const commits=Array.from({length:101},(_,i)=>({sha:'sha'+i,repository:{private:false,full_name:i<100?'fnzh-i/a':'fnzh-i/b'}}));
 const issues=[{id:1,repository_url:'https://api.github.com/repos/fnzh-i/c'}];
 const get=async url=>{
  const parsed=new URL(url),q=parsed.searchParams.get('q');
  if(parsed.pathname.includes('/contributions'))return new Response(html);
  if(parsed.pathname.endsWith('/repos'))return new Response('[]');
  queries.push(q);
  const all=parsed.searchParams.get('per_page')==='100',page=Number(parsed.searchParams.get('page'));
  const rows=all?(parsed.pathname.endsWith('/commits')?commits:issues):[{}];
  return new Response(JSON.stringify({total_count:rows.length,incomplete_results:false,items:all?rows.slice((page-1)*100,page*100):rows}));
 };
 const {snapshot,sources}=await fetchSnapshot({get,now:new Date('2026-12-23T00:00:00Z'),wait:async ms=>waits.push(ms),onDiagnostic:m=>diagnostics.push(m)});
 assert.equal(snapshot.statistics.totalCommits,1);assert.equal(snapshot.statistics.totalPullRequests,1);assert.equal(snapshot.statistics.totalIssues,1);
 assert.equal(snapshot.statistics.contributedRepositoriesLastYear,3);
 assert.deepEqual(JSON.parse(sources['source-searches.json']).lastYear.repositories,['fnzh-i/a','fnzh-i/b','fnzh-i/c']);
 assert.equal(queries.length,6);assert.deepEqual(waits,[2000,2000,2000,2000,2000]);assert.deepEqual(diagnostics,[]);
});
test('duplicate pagination items and invalid totals fail closed with metric codes',async()=>{
 const html=await readFile('assets/activity/source-contributions.html','utf8'),diagnostics=[];
 const get=async url=>{
  const parsed=new URL(url),q=parsed.searchParams.get('q');
  if(parsed.pathname.includes('/contributions'))return new Response(html);
  if(parsed.pathname.endsWith('/repos'))return new Response('[]');
  if(q==='author:fnzh-i is:public'&&parsed.pathname.endsWith('/commits'))return new Response('{"total_count":-1,"incomplete_results":false,"items":[]}');
  if(q.includes('author-date:'))return new Response(JSON.stringify({total_count:2,incomplete_results:false,items:Array.from({length:2},()=>({sha:'duplicate',repository:{private:false,full_name:'fnzh-i/a'}}))}));
  return new Response('{"total_count":1,"incomplete_results":false,"items":[{}]}');
 };
 const {snapshot}=await fetchSnapshot({get,wait:async()=>{},onDiagnostic:m=>diagnostics.push(m)});
 assert.equal(snapshot.statistics.totalCommits,null);
 assert.equal(snapshot.statistics.contributedRepositoriesLastYear,null);
 assert.match(diagnostics[0],/totalCommits.*invalid search/);
 assert.match(diagnostics[1],/contributedRepositoriesLastYear.*duplicate or invalid/);
});
