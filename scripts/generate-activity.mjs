import { readFile, writeFile, mkdir, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { themes, escape, svg, bit } from './design.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
export function parseCalendar(html) {
  const tips=new Map();
  for(const m of html.matchAll(/<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/g)) {
    const id=m[1].match(/\bfor="([^"]+)"/)?.[1];
    const text=m[2].replace(/<[^>]+>/g,'').trim();
    const count=text.match(/^(No|[\d,]+) contributions? on /);
    if(id && count) tips.set(id,count[1]==='No'?0:Number(count[1].replaceAll(',','')));
  }
  const days=[];
  for(const m of html.matchAll(/<(?:td|rect)\b[^>]*\bdata-date="\d{4}-\d{2}-\d{2}"[^>]*>/g)) {
    const attr=name=>m[0].match(new RegExp(`\\b${name}="([^"]+)"`))?.[1];
    const date=attr('data-date'),level=Number(attr('data-level')),count=tips.get(attr('id'));
    if(!Number.isInteger(count)||count<0||!Number.isInteger(level)||level<0||level>4) throw Error('Missing or invalid contribution tooltip');
    days.push({date,count,level});
  }
  days.sort((a,b)=>a.date.localeCompare(b.date));
  if(days.length<350 || days.length>371 || new Set(days.map(d=>d.date)).size!==days.length) throw Error('Incomplete or duplicated calendar');
  for(let i=1;i<days.length;i++) if(Date.parse(days[i].date)-Date.parse(days[i-1].date)!==86400000) throw Error('Calendar date gap');
  return days;
}
export function repoSummary(repos) {
  if(!Array.isArray(repos)||repos.some(r=>r.private!==false||typeof r.name!=='string'||r.owner?.login?.toLowerCase()!=='fnzh-i')) throw Error('Invalid public repository response');
  const own=repos.filter(r=>!r.fork), languages={};
  for(const r of own) if(r.language) languages[r.language]=(languages[r.language]??0)+1;
  return {publicRepositories:repos.length,nonForkRepositories:own.length,languages:Object.entries(languages).sort((a,b)=>b[1]-a[1])};
}
export function streaks(days) {
  let longest=0,run=0;
  for(const d of days){run=d.count?run+1:0;longest=Math.max(longest,run);}
  let i=days.length-1,current=0;
  if(days[i]?.count===0)i--;
  while(i>=0 && days[i--].count>0)current++;
  return {current,longest};
}
export {explorerStatic as explorer} from './activity-cards.mjs';
export async function generate({offline=false,output=join(root,'assets/activity'),getSnapshot}={}) {
 const {fetchSnapshot}=await import('./github-data.mjs');
 const {streakCard,statisticsCard,languagesCard,explorerStatic}=await import('./activity-cards.mjs');
 let previous;
 try{previous=JSON.parse(await readFile(join(root,'assets/activity/snapshot.json'),'utf8'));}catch{}
 let snapshot,sources={};
 if(offline){snapshot=previous;if(!snapshot||snapshot.schemaVersion!==2)throw Error('No complete v2 snapshot available');}
 else {
  const result=await (getSnapshot??fetchSnapshot)();snapshot=result.snapshot;sources=result.sources;
  for(const key of ['totalCommits','totalPullRequests','totalIssues','contributedRepositoriesLastYear']){
   const value=snapshot.statistics?.[key];
   const invalid=!Number.isSafeInteger(value)||value<0;
   if(invalid&&previous?.schemaVersion===2&&previous.statistics?.[key]!==null)throw Error(`Previously valid public statistic became unavailable (${key}); preserving last successful assets`);
   if(invalid&&value!==null)throw Error(`Invalid public statistic (${key}); preserving last successful assets`);
  }
  if(previous?.schemaVersion===2&&snapshot.dataHash===previous.dataHash){snapshot=previous;sources={};}
 }
 if(snapshot.username!=='fnzh-i'||snapshot.days.length<350)throw Error('Invalid snapshot');
 const staging=join(output,'.staging');await mkdir(staging,{recursive:true});
 const files=['snapshot.json'];
 try {
  await writeFile(join(staging,'snapshot.json'),JSON.stringify(snapshot,null,2)+'\n');
  for(const [name,value] of Object.entries(sources)){await writeFile(join(staging,name),value);files.push(name);}
  for(const theme of Object.keys(themes))for(const mobile of [false,true]) {
   const suffix=`${mobile?'mobile-':''}${theme}`;
   for(const [kind,renderer] of [['streak',streakCard],['stats',statisticsCard],['languages',languagesCard],['bit-explorer-static',explorerStatic]]){
    const name=`${kind}-${suffix}.svg`;await writeFile(join(staging,name),renderer(snapshot,theme,mobile));files.push(name);
   }
  }
  for(const name of files)await rename(join(staging,name),join(output,name));
 }finally{await rm(staging,{recursive:true,force:true});}
 console.log(`Generated public data and cards: ${snapshot.days.length} calendar days, ${snapshot.languages.totalBytes} language bytes.`);
 return snapshot;
}
if(process.argv[1]===fileURLToPath(import.meta.url))generate({offline:process.argv.includes('--offline'),output:process.env.PROFILE_ACTIVITY_OUTPUT||join(root,'assets/activity')}).catch(e=>{console.error(`Activity refresh failed; previous assets retained. ${e.message}`);process.exitCode=1;});
