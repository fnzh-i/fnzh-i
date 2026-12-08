import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const hash=value=>createHash('sha256').update(value).digest('hex');
const sources=['scripts/bit-consumption.mjs','scripts/export-explorer.mjs','scripts/render-explorer.py','scripts/activity-cards.mjs','scripts/design.mjs','scripts/vendor/bit-engine.ts','scripts/vendor/bitJump.ts','scripts/vendor/bitMovement.ts','scripts/requirements.txt','assets/branding/fonts/geist-mono-latin.woff2'];
export async function renderFingerprint(snapshot){return hash(JSON.stringify({snapshot:hash(JSON.stringify(snapshot)),sources:await Promise.all(sources.map(async p=>[p,hash(await readFile(p))]))}));}
export async function reusableAnimation(output,fingerprint){
 try{
  const record=JSON.parse(await readFile(join(output,'generation.json'),'utf8'));
  if(record.fingerprint!==fingerprint||Object.keys(record.outputs).length!==6)return false;
  for(const [name,digest] of Object.entries(record.outputs))if(hash(await readFile(join(output,name)))!==digest)return false;
  return true;
 }catch{return false;}
}
export async function recordGeneration(output,fingerprint){
 const names=['bit-explorer-light.gif','bit-explorer-dark.gif','bit-explorer-mobile-light.gif','bit-explorer-mobile-dark.gif','consumption.json','animation-audit.json'];
 const outputs={};for(const name of names)outputs[name]=hash(await readFile(join(output,name)));
 await writeFile(join(output,'generation.json'),JSON.stringify({schemaVersion:1,fingerprint,outputs},null,2)+'\n');
}
