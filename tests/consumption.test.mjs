import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {activeRoute,createTimeline,progressAt,animationStates,expressionFor,eatingExpressions} from '../scripts/bit-consumption.mjs';
const days=counts=>counts.map((count,i)=>({date:new Date(Date.UTC(2024,0,i+1)).toISOString().slice(0,10),count,level:count?Math.min(4,count):0}));
for(const [name,counts] of [['empty',Array(365).fill(0)],['sparse',[0,0,7,0,0,41,0,1]],['dense',Array.from({length:366},(_,i)=>i%50+1)]]){
 test(`${name} calendar: complete deterministic route, exactly-once daily consumption and exact totals`,()=>{
  const d=days(counts),before=JSON.stringify(d),tl=createTimeline(d);
  assert.deepEqual(activeRoute(d),activeRoute(d));assert.equal(new Set(tl.route).size,tl.route.length);
  assert.deepEqual([...tl.route].sort((a,b)=>a-b),d.map((x,i)=>x.count?i:-1).filter(i=>i>=0));
  let sum=0;
  for(const [i,e] of tl.events.entries()){
   assert.equal(progressAt(tl,e.consumeAt-1).consumed,sum);sum+=d[e.index].count;
   assert.deepEqual(progressAt(tl,e.consumeAt),{consumed:sum,cleared:i+1});
   assert.ok(e.attractAt<e.consumeAt&&e.landAt<e.attractAt);
  }
  assert.equal(sum,counts.reduce((a,b)=>a+b,0));assert.equal(tl.total,sum);
  assert.deepEqual(progressAt(tl,tl.completeAt),{consumed:sum,cleared:tl.activeDays});
  assert.deepEqual(progressAt(tl,tl.restoreAt),{consumed:0,cleared:0});assert.equal(JSON.stringify(d),before);
 });
}
test('extended eating poses preserve compatible numeric topology and original eye channels',()=>{
 const all=['idle','curious','coding',...eatingExpressions].map(expressionFor);
 assert.ok(all.every(v=>v.length===45&&v.every(Number.isFinite)));assert.equal(all[0][8],9);assert.equal(all[0][26],7);
 assert.equal(expressionFor('idle')[42],0);assert.ok(expressionFor('mouth-open')[44]>expressionFor('biting')[44]);
});
test('locomotion and facial samples stay finite, continuous, bounded, and reset identically',()=>{
 const {layout,frames,timeline}=animationStates(days([1,0,5,0,41,0,2]));
 assert.deepEqual({...frames.at(-1),i:0},frames[0]);
 for(const f of frames){assert.ok([...f.values,...f.rig,...f.gaze,...f.dot,f.x,f.y].every(Number.isFinite));assert.ok(f.x>=0&&f.x+140*layout.scale<=layout.width);assert.ok(f.y>=45&&f.y+140*layout.scale<layout.height);assert.ok(Math.abs(f.values[36]+f.rig[3])<13);}
 const e=timeline.events[1],middle=frames[Math.floor((e.flightStart+e.landAt)/2)],a=frames[e.flightStart],b=frames[e.landAt];
 assert.ok(middle.y<(a.y+b.y)/2,'Flight follows an upward curve');
 const attracted=frames[e.consumeAt-1];assert.ok(attracted.attraction>0&&attracted.attraction<1);assert.equal(attracted.cleared,1);
});
test('committed receipts cover every real active day once and finish at the real sum',async()=>{
 const s=JSON.parse(await readFile('assets/activity/snapshot.json','utf8'));
 for(const kind of ['desktop','mobile']){
  const r=JSON.parse(await readFile(`assets/activity/consumption-${kind}.json`,'utf8')),tl=createTimeline(s.days);
  assert.equal(r.activeDays,s.days.filter(d=>d.count>0).length);assert.equal(r.total,s.days.reduce((n,d)=>n+d.count,0));assert.equal(r.route.length,r.activeDays);assert.equal(r.frames,tl.frames);
  assert.deepEqual(r.route.map(d=>d.date).sort(),s.days.filter(d=>d.count>0).map(d=>d.date).sort());
  for(const e of r.route)assert.equal(e.count,s.days.find(d=>d.date===e.date).count);
 }
});
