import {themes,svg,escape} from './design.mjs';
import {poseFor,flatten,path} from './vendor/bit-engine.ts';
import {streakDetails,displayLanguages} from './github-data.mjs';
import {gridLayout,createTimeline} from './bit-consumption.mjs';
export const languageColors={TypeScript:'#3178C6',JavaScript:'#F1E05A',CSS:'#663399',HTML:'#E34C26',Python:'#3572A5',Swift:'#F05138',PHP:'#4F5D95',Java:'#B07219',Kotlin:'#A97BFF','C++':'#F34B7D',C:'#555555',Go:'#00ADD8',Ruby:'#701516',Shell:'#89E051',SCSS:'#C6538C',Dart:'#00B4AB',Rust:'#DEA584',Vue:'#41B883',Other:'#8B8B94'};
const txt=(s,x,y,size,color,extra='')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" ${extra}>${escape(s)}</text>`;
const dateRange=s=>s?.startDate?`${s.startDate} → ${s.endDate}`:'No active streak';
export const updated=s=>new Date(s.fetchedAt).toLocaleString('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).replace(',','')+' PHT';
function face(theme,expression,x,y,size){
 const p=poseFor(expression),t=themes[theme];
 return `<g transform="translate(${x} ${y}) scale(${size/140})"><rect x="20" y="20" width="100" height="100" rx="22" fill="${t.fg}"/><g fill="none" stroke="${t.bg}" stroke-linecap="round">${[p.left,p.right].map(e=>`<path d="${path(e.points)}" stroke-width="${e.width}"/><path d="${path(e.extra)}" stroke-width="6" opacity="${e.opacity}"/>`).join('')}</g>${expression==='sleeping'?'':`<circle cx="120" cy="20" r="7" fill="${theme==='dark'?'#7893FF':t.accent}"/>`}</g>`;
}
function frame(w,h,t,body){return `<rect x=".5" y=".5" width="${w-1}" height="${h-1}" rx="16" fill="${t.bg}" stroke="${t.border}"/><g font-family="Arial,Helvetica,sans-serif">${body}</g>`;}
function streakRing(cx,cy,r,color){
 // A 44-degree opening leaves room for BIT to straddle the top of the ring.
 const angle=68*Math.PI/180,dx=r*Math.cos(angle),y=cy-r*Math.sin(angle);
 return `<path data-streak-ring="true" d="M${cx+dx} ${y} A${r} ${r} 0 1 1 ${cx-dx} ${y}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round"/>`;
}
export function streakCard(s,theme,mobile=false){
 const t=themes[theme],a=streakDetails(s.days),w=mobile?640:1200,h=mobile?600:370;
 const expression=a.current.days===0?'sleeping':a.current.days<7?'curious':a.current.days<14?'coding':a.current.days<30?'happy':a.current.days<60?'proud':'excited';
 let b=txt('FN.SH / DEVELOPMENT ACTIVITY',32,40,15,t.muted,'font-family="monospace"');
 if(mobile){
  b+=txt(a.total.toLocaleString('en-US'),32,125,65,t.fg,'font-weight="700"')+txt('TOTAL CONTRIBUTIONS / DISPLAYED WINDOW',32,160,16,t.muted)+txt(`${a.coverage.from} → ${a.coverage.to}`,32,188,17,t.muted);
  b+=`<path d="M32 205H608 M320 246V480" stroke="${t.border}"/>`+streakRing(168,335,92,t.accent)+face(theme,expression,132,207,72);
  b+=txt(a.current.days,168,335,65,t.fg,'text-anchor="middle" dominant-baseline="central" font-weight="700"')+txt('CURRENT STREAK',168,455,17,t.accent,'text-anchor="middle"')+txt(a.longest.days,464,359,65,t.fg,'text-anchor="middle" font-weight="700"')+txt('LONGEST IN WINDOW',464,400,16,t.muted,'text-anchor="middle"');
  b+=txt(dateRange(a.current),168,490,14,t.muted,'text-anchor="middle"')+txt(dateRange(a.longest),464,440,14,t.muted,'text-anchor="middle"');
  b+=txt('A PRACTICE OF BUILDING.',32,548,16,t.muted)+txt('DATA UPDATED: '+updated(s),32,578,14,t.muted);
 }else{
  b+=`<path d="M400 75V270 M800 75V270" stroke="${t.border}"/>`+streakRing(600,169,87,t.accent)+face(theme,expression,568,50,64);
  for(const [x,n,label,range,y] of [[200,a.total,'TOTAL CONTRIBUTIONS',`${a.coverage.from} → ${a.coverage.to}`,180],[600,a.current.days,'CURRENT STREAK',dateRange(a.current),169],[1000,a.longest.days,'LONGEST IN WINDOW',dateRange(a.longest),180]])b+=txt(n.toLocaleString('en-US'),x,y,67,t.fg,`text-anchor="middle" ${x===600?'dominant-baseline="central" ':''}font-weight="700"`)+txt(label,x,285,15,x===600?t.accent:t.muted,'text-anchor="middle"')+txt(range,x,312,14,t.muted,'text-anchor="middle"');
  b+=txt('A PRACTICE OF BUILDING.',32,348,13,t.muted)+txt('DATA UPDATED: '+updated(s),1168,348,13,t.muted,'text-anchor="end"');
 }
 return svg(w,h,'Contribution streak statistics — actual displayed calendar window',frame(w,h,t,b));
}
export function statisticsCard(s,theme,mobile=false){
 const t=themes[theme],w=mobile?640:1200,h=mobile?700:500,a=s.statistics??{},x=mobile?560:790;
 let b=txt('ENGINEERING OVERVIEW / PUBLIC ACTIVITY',32,40,mobile?14:15,t.muted,'font-family="monospace"')+txt('GitHub statistics.',32,96,mobile?38:45,t.fg,'font-weight="700"');
 const rows=[['★','Total stars earned',a.totalStars,'Owned public non-fork repositories'],['●','Total commits / public index',a.totalCommits,'Available GitHub commit-search history'],['⑂','Total pull requests',a.totalPullRequests,'Authored public PRs / all indexed history'],['!','Total issues',a.totalIssues,'Authored public issues / all indexed history'],['▣','Repositories contributed to',a.contributedRepositoriesLastYear,`${a.yearFrom??''} → ${a.yearTo??''} / commits, issues, PRs`]];
 rows.forEach(([icon,label,value,scope],i)=>{const y=mobile?155+i*97:151+i*61;
  b+=txt(icon,34,y,23,t.accent)+txt(label,70,y,mobile?21:23,t.fg)+txt(value===null||value===undefined?'Unavailable':value.toLocaleString('en-US'),x,y,mobile?24:29,t.fg,'text-anchor="end" font-weight="700"')+txt(scope,70,y+(mobile?28:23),mobile?15:13,t.muted);
 });
 if(!mobile)b+=`<circle cx="1003" cy="252" r="108" fill="none" stroke="${t.accent}" stroke-width="2"/>`+face(theme,'coding',930,179,146)+txt('BIT / NO INVENTED RANK',1003,398,13,t.muted,'text-anchor="middle"');
 b+=txt('DATA UPDATED: '+updated(s),32,h-25,14,t.muted);
 return svg(w,h,'GitHub statistics — scope-labeled actual public metrics',frame(w,h,t,b));
}
export function languagesCard(s,theme,mobile=false){
 const t=themes[theme],w=mobile?640:1200,rows=displayLanguages(s.languages),h=mobile?510:390;
 let b=txt('LANGUAGE DISTRIBUTION / PUBLIC REPOSITORIES',32,40,mobile?13:15,t.muted,'font-family="monospace"')+txt('Most used languages.',32,96,mobile?38:45,t.fg,'font-weight="700"');
 let x=32;
 for(const row of rows){const width=(w-64)*row.percentage/100;b+=`<rect x="${x}" y="130" width="${width}" height="18" fill="${languageColors[row.name]??'#8B8B94'}"/>`;x+=width;}
 if(!rows.length)b+=txt('Language data unavailable or no included source bytes.',32,195,18,t.muted);
 rows.forEach((r,i)=>{const col=i%2,row=Math.floor(i/2),x=32+col*(w/2),y=196+row*(mobile?55:36);
  b+=`<circle cx="${x+6}" cy="${y-6}" r="6" fill="${languageColors[r.name]??'#8B8B94'}"/>`+txt(r.name,x+23,y,mobile?20:21,t.fg)+txt(`${r.labelPercentage}%`,x+(mobile?255:510),y,mobile?20:21,t.fg,'text-anchor="end"');
 });
 b+=txt('SOURCE CODE DISTRIBUTION. NOT SKILL LEVEL.',32,h-64,mobile?15:14,t.muted)+txt(`${s.languages?.repositories??0} repositories / ${s.languages?.totalBytes?.toLocaleString('en-US')??'unavailable'} included bytes`,32,h-40,14,t.muted)+txt('DATA UPDATED: '+updated(s),32,h-17,13,t.muted);
 return svg(w,h,'Most used languages — actual included public source bytes',frame(w,h,t,b));
}
export function explorerStatic(s,theme,mobile=false){
 const t=themes[theme],l=gridLayout(s.days,mobile),tl=createTimeline(s.days),w=l.width,h=l.height;
 let b=`<rect width="${w}" height="${h}" fill="${t.bg}"/><g font-family="ui-monospace,monospace">`;
 b+=txt('FN.SH / CONTRIBUTION EXPLORER',mobile?24:36,28,mobile?15:15,t.muted)+txt('BIT.EXE / PROFESSIONALLY HUNGRY',mobile?24:36,52,mobile?12:13,t.accent);
 for(const c of l.cells)b+=`<rect x="${c.x}" y="${c.y}" width="${l.size}" height="${l.size}" rx="${mobile?1.5:3}" fill="${t.heat[c.level]}"><title>${c.date}: ${c.count} publicly displayed contributions</title></rect>`;
 const months=new Set();
 for(const c of l.cells){const month=c.date.slice(0,7);if(!months.has(month)){months.add(month);b+=txt(new Date(c.date+'T00:00:00Z').toLocaleString('en-US',{month:'short',timeZone:'UTC'}),c.x,l.oy+7*l.step+12,mobile?9:11,t.muted);}}
 for(const [row,name] of [[1,'M'],[3,'W'],[5,'F']])b+=txt(name,l.ox-20,l.oy+row*l.step+10,mobile?9:11,t.muted);
 b+=txt(`DISPLAYED CONTRIBUTIONS: ${tl.total.toLocaleString('en-US')} / ACTIVE DAYS: ${tl.activeDays}`,mobile?24:36,mobile?199:270,mobile?14:15,t.fg);
 b+=txt('Static view / complete calendar / consumption is simulated',mobile?24:36,mobile?225:294,mobile?11:12,t.muted)+txt('DATA UPDATED: '+updated(s),mobile?24:700,mobile?251:294,mobile?11:12,t.muted);
 b+='</g>';
 return svg(w,h,'BIT contribution calendar — static complete original data',b);
}
