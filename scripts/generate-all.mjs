import {cp,mkdir,rename,rm,readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {generate} from './generate-activity.mjs';
import {exportExplorer} from './export-explorer.mjs';
const stage='.cache/profile-build/activity',backup='.cache/profile-previous';
await mkdir('.cache/profile-build',{recursive:true});await rm(stage,{recursive:true,force:true});
await cp('assets/activity',stage,{recursive:true});
try{
 execFileSync('python3',['scripts/prepare-fonts.py'],{stdio:'inherit'});
 await generate({offline:process.argv.includes('--offline'),output:stage});
 await exportExplorer(stage);
 execFileSync('python3',['scripts/render-explorer.py',stage],{stdio:'inherit'});
 execFileSync('python3',['scripts/validate.py','--activity',stage],{stdio:'inherit'});
 await rm(backup,{recursive:true,force:true});await rename('assets/activity',backup);
 try{await rename(stage,'assets/activity');}catch(e){await rename(backup,'assets/activity');throw e;}
 await rm(backup,{recursive:true,force:true});
 console.log('Validated asset set replaced atomically.');
}catch(e){await rm(stage,{recursive:true,force:true});console.error('Generation failed; last successful published files retained.');throw e;}
