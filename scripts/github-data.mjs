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
const requestTimeoutMs=25000;
const defaultRetryBudgetMs=180000;
const defaultSnapshotBudgetMs=300000;
const searchIntervalMs=2000;
const transientStatuses=new Set([500,502,503,504]);

// Only controlled diagnostic codes, never raw response messages, query strings,
// subprocess errors, auth headers or token-bearing objects.
class PublicDataError extends Error {
 constructor(code,{status=null,later=false,metric=null}={}){
  super([metric,code,status===null?null:`HTTP ${status}`,later?'preserving assets; try a later run':null].filter(Boolean).join(': '));
  this.name='PublicDataError';this.code=code;this.status=status;this.later=later;this.metric=metric;
 }
}
const diagnostic=error=>error instanceof PublicDataError?error.message:'invalid or unavailable public response';
const stopRequests=error=>error instanceof PublicDataError&&error.later;
async function readJson(response){try{return await response.json();}catch{throw new PublicDataError('invalid public JSON response');}}
function withMetric(error,metric){
 return new PublicDataError(error.code,{status:error.status,later:error.later,metric});
}
function retryAfterMs(value,now){
 if(value===null)return null;
 if(/^\d+$/.test(value)){
  const seconds=Number(value);return Number.isSafeInteger(seconds)&&seconds<=Number.MAX_SAFE_INTEGER/1000?seconds*1000:Infinity;
 }
 if(!/^[A-Za-z]{3}, \d{2} [A-Za-z]{3} \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(value))return null;
 const date=Date.parse(value);return Number.isFinite(date)?Math.max(0,date-now):null;
}
function resetDelayMs(value,now){
 if(value===null||!/^\d+$/.test(value))return null;
 const seconds=Number(value);
 if(!Number.isSafeInteger(seconds)||seconds<=0||seconds>Number.MAX_SAFE_INTEGER/1000)return null;
 // Wait past the reset second, rather than racing its boundary.
 return Math.max(1000,seconds*1000-now+1000);
}
async function rateLimit(response,now){
 if(![403,429].includes(response.status))return null;
 const retryHeader=response.headers.get('retry-after');
 const primary=response.headers.get('x-ratelimit-remaining')==='0';
 let identified=response.status===429||primary||retryHeader!==null;
 if(!identified){
  try{
   const body=await response.json();
   identified=typeof body?.message==='string'&&/secondary rate limit|(?:api )?rate limit exceeded|abuse detection/i.test(body.message);
  }catch{/* inaccessible/malformed forbidden response is not a retry signal */}
 }
 if(!identified)return null;
 const retry=retryAfterMs(retryHeader,now);
 const reset=primary?resetDelayMs(response.headers.get('x-ratelimit-reset'),now):null;
 // A known exhausted primary bucket without a usable reset cannot be retried
 // safely even if the response also advertises a shorter secondary delay.
 return {primary,delay:primary&&reset===null?Infinity:Math.max(retry??(primary?0:60000),reset??0)};
}
function readGhResponse(raw){
 const separator=/\r?\n\r?\n/.exec(raw);
 if(!separator)throw new PublicDataError('unavailable CLI response');
 const statusLine=raw.slice(0,separator.index).split(/\r?\n/),status=Number(statusLine.shift()?.match(/^HTTP\/\d(?:\.\d+)?\s+(\d{3})(?:\s|$)/)?.[1]);
 if(!Number.isInteger(status)||status<200||status>599)throw new PublicDataError('invalid CLI response status');
 const headers=new Headers();
 for(const line of statusLine){const at=line.indexOf(':');if(at>0)headers.append(line.slice(0,at),line.slice(at+1).trim());}
 const body=raw.slice(separator.index+separator[0].length);
 return new Response([204,205,304].includes(status)?null:body,{status,headers});
}
async function ghResponse(url){
 try {
  const {stdout}=await promisify(execFile)('gh',['api','--include','--method','GET',new URL(url).pathname+new URL(url).search],{maxBuffer:20*1024*1024,timeout:requestTimeoutMs});
  return readGhResponse(stdout);
 }catch(error){
  // gh exits nonzero on HTTP errors, but --include captures the same response
  // status/headers. No stdout/stderr is passed into any diagnostic.
  if(typeof error?.stdout==='string'&&error.stdout.startsWith('HTTP/'))return readGhResponse(error.stdout);
  if(error instanceof PublicDataError)throw error;
  throw new PublicDataError('unavailable CLI response');
 }
}
export async function request(url,{fetcher=fetch,wait=sleep,retries=2,clock=Date.now,maxRetryWaitMs=defaultRetryBudgetMs,deadlineMs=Infinity}={}) {
 if(!Number.isSafeInteger(retries)||retries<0||retries>3||!Number.isFinite(maxRetryWaitMs)||maxRetryWaitMs<0||!(Number.isFinite(deadlineMs)||deadlineMs===Infinity))throw new PublicDataError('invalid request retry budget');
 const api=new URL(url).hostname==='api.github.com';
 let waited=0,lastRateDelay=0;
 for(let attempt=0;;attempt++) {
  if(clock()+requestTimeoutMs>deadlineMs)throw new PublicDataError('snapshot request time budget exhausted',{later:true});
  let response;
  try{
   if(process.env.PROFILE_USE_GH==='1'&&api&&fetcher===fetch)response=await ghResponse(url);
   else response=await fetcher(url,{headers:{'User-Agent':'fnsh-public-profile-assets','Accept':'application/vnd.github+json',...(process.env.GITHUB_TOKEN&&api?{Authorization:`Bearer ${process.env.GITHUB_TOKEN}`}:{})},signal:AbortSignal.timeout(requestTimeoutMs)});
  }catch(error){
   if(error instanceof PublicDataError&&error.later)throw error;
   if(attempt>=retries)throw new PublicDataError(lastRateDelay?'rate-limit recovery request unavailable':'public network request unavailable',{later:Boolean(lastRateDelay)});
  }
  if(response?.ok)return response;
  const limit=response?await rateLimit(response,clock()):null;
  const status=response?.status??null;
  if(response&&!limit&&!transientStatuses.has(status))throw new PublicDataError(lastRateDelay?'rate-limit recovery request rejected':'public request rejected',{status,later:Boolean(lastRateDelay)});
  // Once a real rate limit is seen, any terminal failure of its retry sequence
  // stops snapshot retrieval instead of advancing to a different search.
  if(attempt>=retries)throw new PublicDataError(limit||lastRateDelay?'rate limit retry attempts exhausted':'public request retries exhausted',{status,later:Boolean(limit||lastRateDelay)});
  let delay=1000*2**attempt;
  if(limit){
   delay=Math.max(delay,limit.delay,lastRateDelay?2*lastRateDelay:0);
   lastRateDelay=delay;
  }else if(lastRateDelay)delay=Math.max(delay,2*lastRateDelay);
  else if(response){
   // Honor Retry-After on transient (e.g. 503) responses too.
   delay=Math.max(delay,retryAfterMs(response.headers.get('retry-after'),clock())??0);
  }
  if(!Number.isFinite(delay)||waited+delay>maxRetryWaitMs||clock()+delay+requestTimeoutMs>deadlineMs){
   throw new PublicDataError(limit||lastRateDelay?'rate limit wait exceeds retry budget':'retry wait exceeds request budget',{status,later:true});
  }
  if(response?.body&&!response.bodyUsed)await response.body.cancel().catch(()=>{});
  await wait(delay);
  waited+=delay;
 }
}
export async function paginate(url,{get=request,maxPages=100}={}) {
 const result=[];
 for(let page=1;page<=maxPages;page++) {
  const r=await get(`${url}${url.includes('?')?'&':'?'}per_page=100&page=${page}`),batch=await readJson(r);
  if(!Array.isArray(batch))throw Error('Invalid paginated response');
  result.push(...batch);if(batch.length<100)return result;
 }
 throw Error('Pagination safety limit reached');
}
async function search(kind,query,{all=false,get=request}={}) {
 const base=`https://api.github.com/search/${kind}?q=${encodeURIComponent(query)}`;
 let total=null,items=[],seen=new Set();
 for(let page=1;;page++){
  const body=await readJson(await get(`${base}&per_page=${all?100:1}&page=${page}`));
  if(!Number.isSafeInteger(body?.total_count)||body.total_count<0||body.incomplete_results!==false||!Array.isArray(body.items))throw new PublicDataError('incomplete or invalid search result');
  if(total!==null&&body.total_count!==total)throw new PublicDataError('search total changed during pagination');
  total=body.total_count;
  if(all&&total>1000)throw new PublicDataError('search exceeds complete 1000-result retrieval');
  const expected=Math.min(all?100:1,total-items.length);
  if(body.items.length!==expected)throw new PublicDataError('incomplete search page');
  if(all)for(const item of body.items){
   const id=kind==='commits'&&typeof item?.sha==='string'&&typeof item?.repository?.full_name==='string'?item.repository.full_name+':'+item.sha:
            kind==='issues'&&Number.isSafeInteger(item?.id)&&item.id>0?String(item.id):null;
   if(id===null||seen.has(id))throw new PublicDataError('duplicate or invalid search item');
   seen.add(id);
  }
  items.push(...body.items);
  if(!all||items.length===total)return {query,total_count:total,incomplete_results:false,items:all?items:[]};
  if(!body.items.length||page>=10)throw new PublicDataError('incomplete search pagination');
 }
}
export async function fetchSnapshot({get,now=new Date(),wait=sleep,clock=Date.now,budgetMs=defaultSnapshotBudgetMs,searchDelayMs=searchIntervalMs,onDiagnostic=message=>console.warn(message)}={}) {
 if(!Number.isFinite(budgetMs)||budgetMs<=0||!Number.isFinite(searchDelayMs)||searchDelayMs<0)throw new PublicDataError('invalid snapshot time budget');
 const deadlineMs=clock()+budgetMs;
 const rawGet=get??(url=>request(url,{wait,clock,deadlineMs}));
 let priorSearch=false;
 const exhausted=new Map();
 // A single serial queue spaces expensive search pages; no parallel bursts.
 // The total data-fetch budget reserves the rest of the 15-minute CI job for rendering.
 get=async url=>{
  const parsed=new URL(url),api=parsed.hostname==='api.github.com';
  const searching=api&&parsed.pathname.startsWith('/search/');
  const bucket=searching?'search':'core';
  const reset=api?exhausted.get(bucket):undefined;
  const quotaWait=reset===undefined?0:Math.max(0,reset-clock());
  const delay=Math.max(searching&&priorSearch?searchDelayMs:0,quotaWait);
  if(reset!==undefined&&(!Number.isFinite(delay)||delay>defaultRetryBudgetMs))throw new PublicDataError('primary rate limit reset exceeds retry budget',{later:true});
  if(clock()+delay+requestTimeoutMs>deadlineMs)throw new PublicDataError('snapshot request time budget exhausted',{later:true});
  if(delay)await wait(delay);
  if(searching)priorSearch=true;
  const response=await rawGet(url);
  if(api&&response.headers.get('x-ratelimit-remaining')==='0'){
   const until=resetDelayMs(response.headers.get('x-ratelimit-reset'),clock());
   exhausted.set(bucket,until===null?Infinity:clock()+until);
  }else if(api)exhausted.delete(bucket);
  return response;
 };
 const unavailable=(statistics,key,error)=>{
  const reason=diagnostic(error);
  onDiagnostic(`Public metric ${key}: ${reason}`);
  if(stopRequests(error))throw withMetric(error,key);
  statistics.unavailable[key]=reason+'; no estimate substituted.';
 };
 // URLs are public endpoints. Any authenticated response must pass the same scope filters.
 const html=await (await get(`https://github.com/users/${USER}/contributions`)).text();
 const days=validateDays(parseCalendar(html)),repos=await paginate(`https://api.github.com/users/${USER}/repos?type=owner&sort=full_name`,{get});
 const included=qualifyingRepos(repos),languageResponses={};
 // Sequential requests avoid unauthenticated API bursts and duplicate work.
 for(const repo of included)languageResponses[repo.full_name]=await readJson(await get(`https://api.github.com/repos/${repo.full_name}/languages`));
 const languages=languageDistribution(repos,languageResponses),coverage={from:days[0].date,to:days.at(-1).date};
 const yearFrom=new Date(Date.parse(coverage.to)-364*dayMs).toISOString().slice(0,10),searches={};
 const statistics={totalStars:included.reduce((s,r)=>s+r.stargazers_count,0),totalCommits:null,totalPullRequests:null,totalIssues:null,contributedRepositoriesLastYear:null,commitScope:'Public indexed commit search results, all available index history; not GitHub contribution-calendar commit totals.',yearFrom,yearTo:coverage.to,unavailable:{}};
 for(const [key,kind,q] of [
  ['totalCommits','commits',`author:${USER} is:public`],
  ['totalPullRequests','issues',`author:${USER} is:pr is:public`],
  ['totalIssues','issues',`author:${USER} is:issue is:public`]]){
  try{const r=await search(kind,q,{get});statistics[key]=r.total_count;searches[key]={...r,items:undefined};}
  catch(error){unavailable(statistics,key,error);}
 }
 try{
  const range=`${yearFrom}..${coverage.to}`;
  const commits=await search('commits',`author:${USER} is:public author-date:${range}`,{all:true,get});
  const issues=await search('issues',`author:${USER} is:public created:${range}`,{all:true,get});
  const names=new Set();
  for(const item of commits.items){
   if(item.repository?.private!==false||typeof item.repository.full_name!=='string')throw new PublicDataError('invalid public commit repository scope');
   names.add(item.repository.full_name);
  }
  for(const item of issues.items){
   const m=item.repository_url?.match(/^https:\/\/api.github.com\/repos\/([^/]+\/[^/]+)$/);
   if(!m)throw new PublicDataError('invalid public issue repository scope');names.add(m[1]);
  }
  statistics.contributedRepositoriesLastYear=names.size;
  searches.lastYear={from:yearFrom,to:coverage.to,definition:'Distinct public repositories with indexed authored commits or authored issues/PRs opened in this 365-day period; excludes reviews and discussions.',commitMatches:commits.total_count,issueAndPrMatches:issues.total_count,repositories:[...names].sort()};
 }catch(error){unavailable(statistics,'contributedRepositoriesLastYear',error);}
 if(!Number.isSafeInteger(statistics.totalStars)||statistics.totalStars<0)throw Error('Invalid repository star count');
 const publicRepos=repos.map(({id,name,full_name,private:priv,visibility,owner,fork,archived,stargazers_count,language})=>({id,name,full_name,private:priv,visibility,owner:{login:owner.login},fork,archived,stargazers_count,language}));
 const payload={schemaVersion:2,username:USER,scope:'public-profile',source:`https://github.com/users/${USER}/contributions`,days,repositories:{publicRepositories:repos.length,nonForkRepositories:included.length},languages,statistics,streaks:streakDetails(days)};
 return {snapshot:{...payload,fetchedAt:now.toISOString(),dataHash:digest(payload)},sources:{'source-contributions.html':html,'source-repositories.json':JSON.stringify(publicRepos,null,2)+'\n','source-languages.json':JSON.stringify(languageResponses,null,2)+'\n','source-searches.json':JSON.stringify(searches,null,2)+'\n'}};
}
