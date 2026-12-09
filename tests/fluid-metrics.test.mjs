import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reelState,progressAt,rollingNumber,formatNumber,font,textWidth} from '../scripts/fluid-metrics.mjs';
import {streakCard,statisticsCard,languagesCard} from '../scripts/activity-cards.mjs';
import {displayLanguages,streakDetails} from '../scripts/github-data.mjs';
import {metricsBitFrames} from '../scripts/metrics-bit.mjs';
const snapshot=JSON.parse(readFileSync('assets/activity/snapshot.json'));
test('representative integer and decimal targets start at zero, stay monotonic, settle exactly',()=>{
 for(const [values,decimals] of [[[0,2,8,10,20,45,133,671,1195,9999,10000,100000],0],[[0,.01,3.33,18.14,35.96,99.99,100],2]])for(const target of values){
  let previous=0;
  for(let ms=0;ms<=2500;ms+=10){const state=reelState(target,progressAt(ms),decimals);assert.ok(state.value>=previous&&state.value<=state.scaled);previous=state.value;for(const cell of state.cells){assert.ok(cell.fraction>=0&&cell.fraction<1);assert.ok(cell.digit>=0&&cell.digit<=9);}}
  assert.equal(reelState(target,0,decimals).value,0);assert.equal(reelState(target,1,decimals).value,Math.round(target*10**decimals));
  assert.ok(reelState(target,1,decimals).cells.every(c=>c.fraction===0));
 }
});
test('decimal precision and separators remain fixed; no unnecessary leading zeroes',()=>{
 assert.equal(formatNumber(1195),'1,195');assert.equal(formatNumber(100000),'100,000');assert.equal(formatNumber(.01,2),'0.01');assert.equal(formatNumber(100,2),'100.00');
 const output=rollingNumber(10000,300,100,50,'#171717',{progress:0,key:'example'});
 assert.equal((output.match(/mask="url/g)||[]).length,5);assert.equal(reelState(10000,0).cells.filter(c=>c.leading).length,4);
 const widths='0123456789'.split('').map(c=>font.glyphs[c].advance);assert.ok(widths.every(n=>n===widths[0]),'Nunito has tabular default digits');
 assert.equal(textWidth('000',20),textWidth('888',20));
});
test('099 to 100 and 9,999 to 10,000 use coordinated carry without independent reel spins',()=>{
 for(const target of [100,10000]){
  const cells=reelState(target,(target-.5)/target).cells;
  assert.ok(cells.every(c=>Math.abs(c.fraction-.5)<1e-8));assert.ok(cells.slice(1).every(c=>c.digit===9&&c.next===0));assert.equal(cells[0].next,1);
 }
});
test('masks apply only to moving digit groups and disappear in final/zero values',()=>{
 const moving=rollingNumber(671,790,150,29,'#171717',{progress:.52,key:'metric'});
 assert.ok(moving.includes('linearGradient'));assert.ok(moving.includes('stop-opacity="0"'));assert.ok(moving.includes('mask="url(#reel-metric)"'));
 assert.ok(!rollingNumber(671,790,150,29,'#171717').includes('<mask'));
 assert.ok(!rollingNumber(0,790,150,29,'#171717',{progress:.5}).includes('<mask'));
 assert.ok(rollingNumber(null,790,150,29,'#171717').includes('Unavailable'));
 assert.throws(()=>reelState(-1,.5));assert.throws(()=>reelState(NaN,.5));
});
test('all actual targets come from the same validated snapshot and static state is final',()=>{
 const streak=streakDetails(snapshot.days),card=streakCard(snapshot,'light');
 for(const value of [streak.total,streak.current.days,streak.longest.days])assert.ok(card.includes(`data-target="${value}"`));
 const stats=statisticsCard(snapshot,'dark');for(const key of ['totalStars','totalCommits','totalPullRequests','totalIssues','contributedRepositoriesLastYear'])assert.ok(stats.includes(`data-target="${snapshot.statistics[key]}"`));
 assert.ok(!card.includes('<text'));assert.ok(!stats.includes('<text'));assert.ok(!languagesCard(snapshot,'light').includes('<text'));
 assert.ok(!card.includes('<mask'));assert.ok(card.includes('stroke-dashoffset="0"'));
});
test('ring begins empty, keeps its reserved gap, and uses the current counter timeline',()=>{
 for(const mobile of [false,true])for(const ms of [0,150,500,1550,2500]){
  const svg=streakCard(snapshot,'light',mobile,{time:ms}),progress=progressAt(ms,1400),r=mobile?92:87,length=r*316*Math.PI/180;
  assert.ok(svg.includes(`stroke-dashoffset="${length*(1-progress)}"`));assert.ok(svg.includes(`data-counter="current" data-target="${streakDetails(snapshot.days).current.days}" data-progress="${progress}"`));
  assert.ok(svg.includes('stroke-width="10" stroke-linecap="round"'));assert.ok(!svg.includes('<circle cx="600"'));
 }
});
test('language segments remain adjacent, bounded, and synchronized with percentage reels',()=>{
 for(const mobile of [false,true])for(const ms of [0,300,800,1950,2500]){
  const svg=languagesCard(snapshot,'light',mobile,{time:ms}),progress=progressAt(ms),barWidth=(mobile?640:1200)-64;
  const rects=[...svg.matchAll(/<rect data-language="[^"]+" x="([^"]+)" y="130" width="([^"]+)"/g)];
  let end=32;for(const rect of rects){assert.ok(Math.abs(Number(rect[1])-end)<1e-7);assert.ok(Number(rect[2])>=0);end+=Number(rect[2]);}
  assert.ok(Math.abs(end-32-barWidth*progress)<1e-7);
  for(const [i,row] of displayLanguages(snapshot.languages).entries())assert.ok(svg.includes(`data-counter="language-${i}" data-target="${Number(row.labelPercentage)}" data-progress="${progress}"`));
 }
 const empty=languagesCard({...snapshot,languages:{totalBytes:0,items:[],repositories:0}},'light',{time:0});assert.ok(empty.includes('Language data unavailable'));assert.ok(!empty.includes('data-language='));
});
test('overview staggering is restrained and BIT springs end at exact resting geometry',()=>{
 const svg=statisticsCard(snapshot,'light',false,{time:500});
 for(let i=0;i<5;i++)assert.ok(svg.includes(`data-progress="${progressAt(500,1600,150+i*70)}"`));
 for(const expression of ['coding','sleeping','proud']){const frames=metricsBitFrames(expression);assert.equal(frames.length,76);assert.ok(frames.flatMap(f=>f.values).every(Number.isFinite));assert.deepEqual(frames.at(-1).values,frames[0].values);assert.deepEqual(frames.at(-1).gaze,[0,0]);}
});
