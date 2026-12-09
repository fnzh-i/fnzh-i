import {cp,mkdir,rename,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {generate} from './generate-activity.mjs';
import {exportExplorer} from './export-explorer.mjs';
import {renderFingerprint,reusableAnimation,recordGeneration} from './activity-cache.mjs';
import {renderMetrics} from './render-metrics.mjs';
const stage='.cache/profile-build/activity',backup='.cache/profile-previous';
await mkdir('.cache/profile-build',{recursive:true});await rm(stage,{recursive:true,force:true});
await cp('assets/activity',stage,{recursive:true});
try{
 execFileSync('python3',['scripts/prepare-fonts.py'],{stdio:'inherit'});
 const snapshot=await generate({offline:process.argv.includes('--offline'),output:stage});
 const fingerprint=await renderFingerprint(snapshot);
 if(!process.argv.includes('--force')&&await reusableAnimation(stage,fingerprint))console.log('Unchanged validated animation inputs and outputs; reusing existing GIFs and receipt.');
 else{
  await exportExplorer(stage);
  execFileSync('python3',['scripts/render-explorer.py',stage],{stdio:'inherit'});
  await recordGeneration(stage,fingerprint);
 }
 await renderMetrics(stage,{force:process.argv.includes('--force')});
 execFileSync('python3',['scripts/validate.py','--activity',stage],{stdio:'inherit'});
 await rm(backup,{recursive:true,force:true});await rename('assets/activity',backup);
 try{await rename(stage,'assets/activity');}catch(e){await rename(backup,'assets/activity');throw e;}
 await rm(backup,{recursive:true,force:true});
 console.log('Validated asset set replaced atomically.');
}catch(e){await rm(stage,{recursive:true,force:true});console.error('Generation failed; last successful generated files retained.');throw e;}
