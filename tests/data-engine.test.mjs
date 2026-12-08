import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {streakDetails,qualifyingRepos,languageDistribution,displayLanguages,paginate,request,validateDays,digest} from '../scripts/github-data.mjs';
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
test('rate limits use bounded backoff and never substitute a zero response',async()=>{
 const waits=[];let calls=0;const r=await request('https://example.invalid',{fetcher:async()=>++calls<3?new Response('{}',{status:429}):new Response('{"ok":true}'),wait:async ms=>waits.push(ms)});
 assert.equal(r.status,200);assert.deepEqual(waits,[1000,2000]);
 await assert.rejects(request('https://example.invalid',{fetcher:async()=>new Response('{}',{status:403,headers:{'retry-after':'3600'}}),wait:async()=>{}}),/later run/);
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
