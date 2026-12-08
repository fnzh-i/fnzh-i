// Run only AFTER an explicitly authorized first publication has succeeded.
import {readFile,writeFile} from 'node:fs/promises';
const base='https://raw.githubusercontent.com/fnzh-i/fnzh-i/profile-assets/';
const readme=await readFile('README.md','utf8');
const paths=[...new Set(readme.match(/assets\/activity\/[a-z0-9.-]+\.(?:svg|gif|json)/g)||[])];
if(!paths.length)throw Error('No activity paths found');
for(const path of paths){const r=await fetch(base+path,{method:'HEAD',signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('Generated branch assets are not ready. README was not changed.');}
const updated=readme.replace(/(?<!https:\/\/raw\.githubusercontent\.com\/fnzh-i\/fnzh-i\/profile-assets\/)assets\/activity\/[a-z0-9.-]+\.(?:svg|gif|json)/g,p=>base+p);
if(process.argv.includes('--write')){await writeFile('README.md',updated);console.log('Updated activity URLs for review; commit through a normal pull request.');}
else{await writeFile('.cache/README.generated-links.md',updated);console.log('Review .cache/README.generated-links.md. Rerun with --write to apply locally.');}
