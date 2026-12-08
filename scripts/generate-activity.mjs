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
export function explorer(snapshot,theme,animated=true) {
  const t=themes[theme],days=snapshot.days,firstDay=new Date(days[0].date+'T00:00:00Z').getUTCDay();
  const total=days.reduce((s,d)=>s+d.count,0),step=20,ox=66,oy=100;
  const cell=(d,i)=>({x:ox+Math.floor((i+firstDay)/7)*step,y:oy+((i+firstDay)%7)*step});
  const cells=days.map((d,i)=>{const p=cell(d,i);return `<rect x="${p.x}" y="${p.y}" width="15" height="15" rx="3" fill="${t.heat[d.level]}"><title>${d.date}: ${d.count} publicly displayed contributions</title></rect>`;}).join('');
  // Visit sampled activity peaks and a quiet cell; close the path at the start.
  const active=days.map((d,i)=>({...d,i})).filter(d=>d.count>0).sort((a,b)=>b.count-a.count);
  const indices=[0,...active.filter((d,i)=>i%Math.max(1,Math.floor(active.length/6))===0).slice(0,6).map(d=>d.i),days.findIndex(d=>d.count===0)].filter(i=>i>=0).sort((a,b)=>a-b);
  const points=[...new Set(indices)].map(i=>({...cell(days[i],i),i}));
  points.push(points[0]);
  const duration=16,segment=duration/(points.length-1);
  let path=`M${points[0].x-11} ${points[0].y-44}`;
  for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];path+=` C${a.x-11} ${Math.max(52,a.y-95)} ${b.x-11} ${Math.max(52,b.y-95)} ${b.x-11} ${b.y-44}`;}
  const pose=animated?`<animateMotion dur="${duration}s" repeatCount="indefinite" path="${path}" calcMode="spline" keyPoints="${points.map((_,i)=>i/(points.length-1)).join(';')}" keyTimes="${points.map((_,i)=>i/(points.length-1)).join(';')}" keySplines="${points.slice(1).map(()=>'.25 0 .2 1').join(';')}"/>`:'';
  // Animated cubic eye interpolation preserves BIT's original two-stroke topology.
  const coding='M42 61 C45.33 64 48.67 67 52 70',happy='M39 72 C43 62 51 62 55 72',idle='M46.5 62.5 C46.5 67.5 46.5 72.5 46.5 77.5';
  const eyes=animated?`<g stroke="${t.bg}" stroke-linecap="round" fill="none"><path d="${idle}" stroke-width="9"><animate attributeName="stroke-width" values="9;7;6;9;9" keyTimes="0;.25;.5;.85;1" dur="16s" repeatCount="indefinite"/><animate attributeName="d" values="${idle};${happy};${coding};${idle};${idle}" keyTimes="0;.25;.5;.85;1" dur="16s" repeatCount="indefinite"/></path><path d="M76 70 C82 70 90 70 96 70" stroke-width="7"><animate attributeName="d" values="M76 70 C82 70 90 70 96 70;M79 72 C83 62 91 62 95 72;M78 79 C84 79 90 79 96 79;M78 73 C82 63 90 63 94 73;M76 70 C82 70 90 70 96 70" keyTimes="0;.25;.5;.85;1" dur="16s" repeatCount="indefinite"/></path><path d="M52 70L42 79" stroke-width="6" opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.25;.5;.85;1" dur="16s" repeatCount="indefinite"/></path></g>`:'';
  return svg(1200,300,'BIT Contribution Explorer — actual publicly displayed GitHub contribution history',`<rect width="1200" height="300" fill="${t.bg}"/><style>@media(prefers-reduced-motion:reduce){.moving{display:none}}</style><g font-family="ui-monospace,monospace" font-size="13" fill="${t.muted}"><text x="36" y="30">BIT.EXE / EXPLORING CONTRIBUTION HISTORY</text><text x="36" y="266">${days[0].date} → ${days.at(-1).date} / PUBLIC PROFILE</text><text x="36" y="286">${total.toLocaleString('en-US')} displayed contributions · snapshot ${snapshot.fetchedAt.slice(0,10)}</text><text x="1008" y="271">LESS</text><text x="1139" y="271">MORE</text></g><path d="M36 46H1164" stroke="${t.border}"/>${cells}${t.heat.map((c,i)=>`<rect x="${1055+i*16}" y="260" width="12" height="12" rx="2" fill="${c}"/>`).join('')}<g class="${animated?'moving':'static'}" ${animated?'':`transform="translate(${points[0].x-11} ${points[0].y-44})"`}>${pose}<g transform="scale(.28)">${animated?`<rect x="20" y="20" width="100" height="100" rx="22" fill="${t.fg}"/>${eyes}<circle cx="120" cy="20" r="7" fill="${t.accent}"><animate attributeName="cy" values="20;18.5;20" dur="2.1s" repeatCount="indefinite"/></circle>`:bit(theme)}</g></g>`);
}
export function statsSvg(snapshot,theme) {
  const t=themes[theme],{current,longest}=streaks(snapshot.days),r=snapshot.repositories;
  let body=`<rect width="1200" height="260" fill="${t.bg}"/><g font-family="ui-monospace,monospace" fill="${t.fg}"><text x="36" y="34" font-size="14">$ git log --stats / PUBLIC SNAPSHOT</text><text x="36" y="77" font-size="24">${r.publicRepositories} public repos</text><text x="430" y="77" font-size="24">${current} day current streak</text><text x="850" y="77" font-size="24">${longest} day longest</text><text x="36" y="116" fill="${t.muted}" font-size="13">Repository primary languages / ${r.nonForkRepositories} owned non-fork repositories</text>`;
  let x=36;
  r.languages.slice(0,6).forEach(([name,count])=>{const w=count/r.nonForkRepositories*1100;body+=`<rect x="${x}" y="139" width="${Math.max(w-4,1)}" height="12" fill="${t.accent}" opacity="${.45+.5*count/r.languages[0][1]}"/>`;x+=w;});
  body+=`<text x="36" y="185" font-size="14">${escape(r.languages.slice(0,6).map(([n,c])=>`${n} ${c}`).join(' · '))}</text><text x="36" y="221" fill="${t.muted}" font-size="12">Repository counts, not proficiency. Streaks use the displayed calendar window; snapshot ${snapshot.fetchedAt.slice(0,10)}.</text><text x="36" y="243" fill="${t.muted}" font-size="12">Contribution totals are not commit totals. Anonymous private activity may be included when publicly enabled.</text></g>`;
  return svg(1200,260,'Public repository and contribution-window statistics',body);
}
async function get(url) {
  const r=await fetch(url,{headers:{'User-Agent':'fnsh-profile-assets','Accept':'application/vnd.github+json'},signal:AbortSignal.timeout(25000)});
  if(!r.ok)throw Error(`Public GitHub request failed (${r.status})`);
  return r;
}
export async function generate({offline=false,output=join(root,'assets/activity')}={}) {
  let snapshot,sourceHtml,sourceRepos;
  if(offline) {
    snapshot=JSON.parse(await readFile(join(root,'assets/activity/snapshot.json'),'utf8'));
  } else {
    // Deliberately unauthenticated: no token, private repo names, or private API scope.
    const html=await (await get('https://github.com/users/fnzh-i/contributions')).text();
    const repos=[];
    for(let page=1;;page++) {
      const batch=await (await get(`https://api.github.com/users/fnzh-i/repos?per_page=100&type=owner&sort=full_name&page=${page}`)).json();
      if(!Array.isArray(batch))throw Error('Invalid repository page');
      repos.push(...batch); if(batch.length<100)break;
      if(page>=20)throw Error('Repository pagination exceeded safe limit');
    }
    snapshot={schemaVersion:1,username:'fnzh-i',fetchedAt:new Date().toISOString(),scope:'public-profile',source:'https://github.com/users/fnzh-i/contributions',days:parseCalendar(html),repositories:repoSummary(repos)};
    sourceHtml=html;sourceRepos=JSON.stringify(repos,null,2)+'\n';
  }
  if(snapshot.username!=='fnzh-i'||snapshot.days.length<350)throw Error('Invalid snapshot');
  const staging=join(output,'.staging');await mkdir(staging,{recursive:true});
  try {
    await writeFile(join(staging,'snapshot.json'),JSON.stringify(snapshot,null,2)+'\n');
    if(sourceHtml){await writeFile(join(staging,'source-contributions.html'),sourceHtml);await writeFile(join(staging,'source-repositories.json'),sourceRepos);}
    for(const theme of Object.keys(themes)) {
      await writeFile(join(staging,`contributions-${theme}.svg`),explorer(snapshot,theme));
      await writeFile(join(staging,`contributions-${theme}-static.svg`),explorer(snapshot,theme,false));
      await writeFile(join(staging,`stats-${theme}.svg`),statsSvg(snapshot,theme));
    }
    // Fetch and validation finish before touching the previous good assets.
    for(const name of ['snapshot.json',...Object.keys(themes).flatMap(t=>[`contributions-${t}.svg`,`contributions-${t}-static.svg`,`stats-${t}.svg`])])await rename(join(staging,name),join(output,name));
    if(sourceHtml)for(const name of ['source-contributions.html','source-repositories.json'])await rename(join(staging,name),join(output,name));
  } finally {await rm(staging,{recursive:true,force:true});}
  console.log(`Generated actual activity: ${snapshot.days.length} days, ${snapshot.repositories.publicRepositories} public repositories.`);
}
if(process.argv[1]===fileURLToPath(import.meta.url))generate({offline:process.argv.includes('--offline')}).catch(()=>{console.error('Activity refresh failed. Previous snapshot and assets retained.');process.exitCode=1;});
