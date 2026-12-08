// Run only AFTER an explicitly authorized first publication has succeeded.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {prepareActivation} from './activity-links.mjs';
const result=await prepareActivation(await readFile('README.md','utf8'));
const config=JSON.stringify(result.config,null,2)+'\n';
if(process.argv.includes('--write')){
 await writeFile('profile.config.json',config);await writeFile('README.md',result.readme);
 console.log('Verified activity URLs applied locally with persistent configuration; review and commit through a pull request.');
}else{
 await mkdir('.cache',{recursive:true});await writeFile('.cache/README.generated-links.md',result.readme);await writeFile('.cache/profile.config.generated.json',config);
 console.log('Verified preview: .cache/README.generated-links.md and .cache/profile.config.generated.json. Nothing activated.');
}
