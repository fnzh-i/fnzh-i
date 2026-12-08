import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile,mkdir,rm,writeFile } from 'node:fs/promises';
import { parseCalendar,repoSummary,streaks,explorer,generate } from '../scripts/generate-activity.mjs';
import { poseFor,flatten,Springs } from '../scripts/vendor/bit-engine.ts';
import {qualifyingRepos} from '../scripts/github-data.mjs';
const fixture=(mutate=x=>x)=>Array.from({length:365},(_,i)=>{
 const date=new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10);
 return mutate(`<td data-date="${date}" data-level="${i%5}" id="d${i}"></td><tool-tip for="d${i}">${i===0?'No':i===1?'1':i===2?'1,234':'2'} contributions on January 1st.</tool-tip>`,i);
}).join('');

test('calendar uses exact tooltip counts, including zero and thousands',()=>{
 const d=parseCalendar(fixture());assert.equal(d.length,365);assert.deepEqual(d.slice(0,3).map(x=>x.count),[0,1,1234]);
});
test('calendar sorts GitHub row order into date order',()=>{
 const rows=fixture().match(/<td[\s\S]*?<\/tool-tip>/g).reverse();assert.equal(parseCalendar(rows.join(''))[0].date,'2025-01-01');
});
test('missing tooltips never become invented zeroes',()=>assert.throws(()=>parseCalendar(fixture((s,i)=>i===1?s.replace('<tool-tip','<missing'):s)),/tooltip/));
test('partial, duplicate and invalid-level calendars fail closed',()=>{
 assert.throws(()=>parseCalendar(''),/Incomplete/);
 assert.throws(()=>parseCalendar(fixture((s,i)=>i===1?s.replace('2025-01-02','2025-01-01'):s)),/duplicated/);
 assert.throws(()=>parseCalendar(fixture((s,i)=>i===1?s.replace('data-level="1"','data-level="9"'):s)),/invalid/);
});
test('private and unrelated-owner repository payloads are rejected',()=>{
 assert.throws(()=>repoSummary([{private:true,name:'redacted',owner:{login:'fnzh-i'}}]),/Invalid public/);
 assert.throws(()=>repoSummary([{private:false,name:'sample',owner:{login:'elsewhere'}}]),/Invalid public/);
});
test('language counts exclude forks and repositories without a primary language',()=>{
 const r=repoSummary([{private:false,name:'a',owner:{login:'fnzh-i'},language:'Swift'}, {private:false,name:'b',owner:{login:'fnzh-i'},language:'Java',fork:true},{private:false,name:'c',owner:{login:'fnzh-i'},language:null}]);
 assert.deepEqual(r,{publicRepositories:3,nonForkRepositories:2,languages:[['Swift',1]]});
});
test('streak uses the displayed window and tolerates an unfinished final day',()=>{
 assert.deepEqual(streaks([1,1,0,1,1,1,0].map(count=>({count}))),{current:3,longest:3});
 assert.deepEqual(streaks([0,0].map(count=>({count}))),{current:0,longest:0});
});
test('committed calendar agrees exactly with captured public source',async()=>{
 const snapshot=JSON.parse(await readFile('assets/activity/snapshot.json','utf8'));
 assert.deepEqual(snapshot.days,parseCalendar(await readFile('assets/activity/source-contributions.html','utf8')));
 const repos=JSON.parse(await readFile('assets/activity/source-repositories.json','utf8'));
 assert.equal(snapshot.repositories.publicRepositories,repos.length);
 assert.equal(snapshot.repositories.nonForkRepositories,qualifyingRepos(repos).length);
});
test('explorer contains every actual date and exact count, without invented cells',async()=>{
 const snap=JSON.parse(await readFile('assets/activity/snapshot.json','utf8'));
 const s=explorer(snap,'light',false);
 for(const d of snap.days)assert.ok(s.includes(`${d.date}: ${d.count} publicly displayed contributions`));
 assert.equal((s.match(/publicly displayed contributions/g)||[]).length,snap.days.length);
 assert.ok(!s.includes('<animate'));
});
test('network failure retains previous good outputs byte for byte',async()=>{
 const output='.cache/test-fallback';await mkdir(output,{recursive:true});await writeFile(output+'/snapshot.json','previous good data');
 const original=globalThis.fetch;globalThis.fetch=async()=>{throw Error('offline');};
 try {await assert.rejects(generate({output}));assert.equal(await readFile(output+'/snapshot.json','utf8'),'previous good data');}
 finally{globalThis.fetch=original;await rm(output,{recursive:true,force:true});}
});
test('BIT original pose preserves asymmetric face and body channels',()=>{
 const p=poseFor('idle');assert.equal(p.left.width,9);assert.equal(p.right.width,7);assert.deepEqual([p.left.points[0],p.left.points[1],p.left.points[6],p.left.points[7]],[46.5,62.5,46.5,77.5]);
 assert.deepEqual([p.right.points[0],p.right.points[1],p.right.points[6],p.right.points[7]],[76,70,96,70]);
});
test('all reused expressions interpolate through stable bounded springs',()=>{
 const s=new Springs(flatten(poseFor('idle')));
 for(const name of ['curious','coding','happy','wink','sleeping','idle'])for(let i=0;i<100;i++)assert.ok(s.step(flatten(poseFor(name)),.05).every(Number.isFinite));
});
