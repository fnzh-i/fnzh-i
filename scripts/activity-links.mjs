export const generatedBase='https://raw.githubusercontent.com/fnzh-i/fnzh-i/profile-assets/assets/activity/';
export const relativeBase='assets/activity/';
const references=/((?:src|srcset|href)=["']|\]\()((?:https:\/\/raw\.githubusercontent\.com\/fnzh-i\/fnzh-i\/profile-assets\/)?assets\/activity\/[a-z0-9.-]+\.(?:svg|gif|json))(?=["')])/g;
export function activityPaths(readme){return [...new Set([...readme.matchAll(references)].map(m=>m[2].slice(m[2].lastIndexOf(relativeBase))))];}
export function withActivityBase(readme,base){
 if(![generatedBase,relativeBase].includes(base))throw Error('Unsupported activity base');
 return readme.replace(references,(_all,prefix,url)=>prefix+base+url.slice(url.lastIndexOf(relativeBase)+relativeBase.length));
}
export async function prepareActivation(readme,{fetcher=fetch}={}){
 const paths=activityPaths(readme);if(!paths.length)throw Error('No activity image/data links found');
 for(const path of paths){const response=await fetcher(generatedBase+path.slice(relativeBase.length),{method:'HEAD',signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('Generated branch assets are not ready. README and configuration remain unchanged.');}
 return {readme:withActivityBase(readme,generatedBase),config:{activityBase:generatedBase},verified:paths.length};
}
