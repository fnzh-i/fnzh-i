import {createHash} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {parseCalendar} from './generate-activity.mjs';

export const USER='fnzh-i';
export const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
export const dayMs=86400000;
export function validateDays(days) {
 if(!Array.isArray(days)||!days.length)throw Error('Missing calendar');
 const seen=new Set();
 for(let i=0;i<days.length;i++) {
  const d=days[i];
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!Number.isSafeInteger(d.count)||d.count<0||!Number.isInteger(d.level)||d.level<0||d.level>4||seen.has(d.date)||new Date(d.date+'T00:00:00Z').toISOString().slice(0,10)!==d.date)throw Error('Invalid or duplicate calendar date/count');
  if(i&&Date.parse(d.date)-Date.parse(days[i-1].date)!==dayMs)throw Error('Nonconsecutive calendar');
  seen.add(d.date);
 }
 return days;
}
export function streakDetails(days,asOf=days.at(-1)?.date) {
 validateDays(days);
 const end=days.filter(d=>d.date<=asOf),empty={days:0,startDate:null,endDate:null};
 let longest={...empty},run={...empty};
 for(const d of end) {
  run=d.count?{days:run.days+1,startDate:run.startDate??d.date,endDate:d.date}:{...empty};
  if(run.days>longest.days)longest={...run};
 }
 let i=end.length-1;
 if(end[i]?.date===asOf&&!end[i].count)i--;
 let current={...empty};
 // Never present a stale snapshot streak as current on a later calendar date.
 const yesterday=new Date(Date.parse(asOf)-dayMs).toISOString().slice(0,10);
 if(end[i]&&end[i].date>=yesterday){
  const last=end[i].date;
  while(i>=0&&end[i].count>0){current.days++;current.startDate=end[i--].date;}
  current.endDate=current.days?last:null;
 }
 return {current,longest,total:days.reduce((s,d)=>s+d.count,0),coverage:{from:days[0].date,to:days.at(-1).date}};
}
export function qualifyingRepos(repos) {
 if(!Array.isArray(repos))throw Error('Missing repositories');
 const ids=new Set();
 for(const r of repos){
  if(r.private!==false||r.visibility&&r.visibility!=='public'||r.owner?.login?.toLowerCase()!==USER||!Number.isSafeInteger(r.id)||typeof r.name!=='string'||!/^[-\w.]+$/.test(r.name)||r.full_name!==`${r.owner.login}/${r.name}`||ids.has(r.id))throw Error('Repository privacy, ownership or duplicate validation failed');
  ids.add(r.id);
 }
 return repos.filter(r=>!r.fork&&r.name.toLowerCase()!==USER);
}
export function languageDistribution(repos,responses) {
 const included=qualifyingRepos(repos),totals={};
 for(const repo of included) {
  const data=responses[repo.full_name];
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Missing language response');
  for(const [name,bytes] of Object.entries(data)){
   if(!Number.isSafeInteger(bytes)||bytes<0)throw Error('Invalid language bytes');
   totals[name]=(totals[name]??0)+bytes;
  }
 }
 const bytes=Object.values(totals).reduce((s,n)=>s+n,0);
 return {totalBytes:bytes,repositories:included.length,policy:'Owned public non-fork repositories, including archived; profile repository excluded. GitHub Linguist bytes.',items:Object.entries(totals).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([name,n])=>({name,bytes:n,percentage:bytes?n/bytes*100:0}))};
}
export function displayLanguages(data,limit=7) {
 if(!data?.totalBytes)return [];
 const rows=data.items.slice(0,limit).map(x=>({...x})),rest=data.items.slice(limit).reduce((s,d)=>s+d.bytes,0);
 if(rest)rows.push({name:'Other',bytes:rest,percentage:rest/data.totalBytes*100});
 // Largest-remainder allocation to hundredths: labels sum to precisely 100.00.
 const units=rows.map(x=>x.percentage*100),rounded=units.map(Math.floor);
 const order=units.map((x,i)=>({i,remainder:x-rounded[i]})).sort((a,b)=>b.remainder-a.remainder);
 for(let left=10000-rounded.reduce((a,b)=>a+b,0),i=0;left>0;left--,i++)rounded[order[i%order.length].i]++;
 return rows.map((x,i)=>({...x,labelPercentage:(rounded[i]/100).toFixed(2)}));
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function request(url,{fetcher=fetch,wait=sleep,retries=2}={}) {
 for(let attempt=0;;attempt++) {
  let response;
  try {
   if(process.env.PROFILE_USE_GH==='1'&&new URL(url).hostname==='api.github.com'){
    // Uses an existing local CLI session without reading or printing its token.
    const {stdout}=await promisify(execFile)('gh',['api','--method','GET',new URL(url).pathname+new URL(url).search],{maxBuffer:20*1024*1024});
    return new Response(stdout,{status:200,headers:{'content-type':'application/json'}});
   }
   response=await fetcher(url,{headers:{'User-Agent':'fnsh-public-profile-assets','Accept':'application/vnd.github+json',...(process.env.GITHUB_TOKEN&&new URL(url).hostname==='api.github.com'?{Authorization:`Bearer ${process.env.GITHUB_TOKEN}`}:{})},signal:AbortSignal.timeout(25000)});
   if(response.ok)return response;
   if(![403,429,500,502,503,504].includes(response.status)||attempt>=retries)throw Error(`GitHub request failed: HTTP ${response.status} (${new URL(url).pathname})`);
  }catch(e){if(attempt>=retries||response&&!([403,429,500,502,503,504].includes(response.status)))throw e;}
  // Respect modest Retry-After; do not block a job indefinitely on exhausted limits.
  const retry=Number(response?.headers.get('retry-after')??0);
  if(retry>30)throw Error('GitHub rate limit requires a later run');
  await wait(Math.max(retry*1000,1000*2**attempt));
 }
}
export async function paginate(url,{get=request,maxPages=100}={}) {
 const result=[];
 for(let page=1;page<=maxPages;page++) {
  const r=await get(`${url}${url.includes('?')?'&':'?'}per_page=100&page=${page}`),batch=await r.json();
  if(!Array.isArray(batch))throw Error('Invalid paginated response');
  result.push(...batch);if(batch.length<100)return result;
 }
 throw Error('Pagination safety limit reached');
}
async function search(kind,query,{all=false,get=request}={}) {
 const base=`https://api.github.com/search/${kind}?q=${encodeURIComponent(query)}`;
 let total=null,items=[];
 for(let page=1;;page++){
  const body=await (await get(`${base}&per_page=${all?100:1}&page=${page}`)).json();
  if(!Number.isSafeInteger(body.total_count)||body.incomplete_results!==false||!Array.isArray(body.items))throw Error('Incomplete search result');
  if(total!==null&&body.total_count!==total)throw Error('Search changed during pagination; retry later');
  total=body.total_count;
  if(all&&total>1000)throw Error('Search exceeds complete 1000-result retrieval');
  items.push(...body.items);
  if(!all||items.length>=total)return {query,total_count:total,incomplete_results:false,items:all?items:[]};
  if(!body.items.length||page>=10)throw Error('Incomplete search pagination');
 }
}
export async function fetchSnapshot({get=request,now=new Date()}={}) {
 // URLs are public endpoints. Any authenticated response must pass the same scope filters.
 const html=await (await get(`https://github.com/users/${USER}/contributions`)).text();
 const days=validateDays(parseCalendar(html)),repos=await paginate(`https://api.github.com/users/${USER}/repos?type=owner&sort=full_name`,{get});
 const included=qualifyingRepos(repos),languageResponses={};
 // Sequential requests avoid unauthenticated API bursts and duplicate work.
 for(const repo of included)languageResponses[repo.full_name]=await (await get(`https://api.github.com/repos/${repo.full_name}/languages`)).json();
 const languages=languageDistribution(repos,languageResponses),coverage={from:days[0].date,to:days.at(-1).date};
 const yearFrom=new Date(Date.parse(coverage.to)-364*dayMs).toISOString().slice(0,10),searches={};
 const statistics={totalStars:included.reduce((s,r)=>s+r.stargazers_count,0),totalCommits:null,totalPullRequests:null,totalIssues:null,contributedRepositoriesLastYear:null,commitScope:'Public indexed commit search results, all available index history; not GitHub contribution-calendar commit totals.',yearFrom,yearTo:coverage.to,unavailable:{}};
 for(const [key,kind,q] of [
  ['totalCommits','commits',`author:${USER} is:public`],
  ['totalPullRequests','issues',`author:${USER} is:pr is:public`],
  ['totalIssues','issues',`author:${USER} is:issue is:public`]]){
  try{const r=await search(kind,q,{get});statistics[key]=r.total_count;searches[key]={...r,items:undefined};}
  catch{statistics.unavailable[key]='Public search unavailable or incomplete; no estimate substituted.';}
 }
 try{
  const range=`${yearFrom}..${coverage.to}`;
  const commits=await search('commits',`author:${USER} is:public author-date:${range}`,{all:true,get});
  const issues=await search('issues',`author:${USER} is:public created:${range}`,{all:true,get});
  const names=new Set();
  for(const item of commits.items){
   if(item.repository?.private!==false||typeof item.repository.full_name!=='string')throw Error('Nonpublic commit result');
   names.add(item.repository.full_name);
  }
  for(const item of issues.items){
   const m=item.repository_url?.match(/^https:\/\/api.github.com\/repos\/([^/]+\/[^/]+)$/);
   if(!m)throw Error('Invalid public issue repository');names.add(m[1]);
  }
  statistics.contributedRepositoriesLastYear=names.size;
  searches.lastYear={from:yearFrom,to:coverage.to,definition:'Distinct public repositories with indexed authored commits or authored issues/PRs opened in this 365-day period; excludes reviews and discussions.',commitMatches:commits.total_count,issueAndPrMatches:issues.total_count,repositories:[...names].sort()};
 }catch{statistics.unavailable.contributedRepositoriesLastYear='Complete public search coverage unavailable (including any 1000-result cap); no partial count.';}
 if(!Number.isSafeInteger(statistics.totalStars)||statistics.totalStars<0)throw Error('Invalid repository star count');
 const publicRepos=repos.map(({id,name,full_name,private:priv,visibility,owner,fork,archived,stargazers_count,language})=>({id,name,full_name,private:priv,visibility,owner:{login:owner.login},fork,archived,stargazers_count,language}));
 const payload={schemaVersion:2,username:USER,scope:'public-profile',source:`https://github.com/users/${USER}/contributions`,days,repositories:{publicRepositories:repos.length,nonForkRepositories:included.length},languages,statistics,streaks:streakDetails(days)};
 return {snapshot:{...payload,fetchedAt:now.toISOString(),dataHash:digest(payload)},sources:{'source-contributions.html':html,'source-repositories.json':JSON.stringify(publicRepos,null,2)+'\n','source-languages.json':JSON.stringify(languageResponses,null,2)+'\n','source-searches.json':JSON.stringify(searches,null,2)+'\n'}};
}
