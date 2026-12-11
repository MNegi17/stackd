import {spawnSync} from 'node:child_process';
import {existsSync,readdirSync,unlinkSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
for(const args of [['node_modules/typescript/bin/tsc','-b'],['node_modules/vite/bin/vite.js','build','--outDir','dist-native']]){
 const result=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit'});if(result.status!==0)process.exit(result.status??1);
}
// Do not embed previous APK downloads inside a new APK.
const downloads=resolve(root,'dist-native','downloads');
if(existsSync(downloads))for(const entry of readdirSync(downloads,{withFileTypes:true}))if(entry.isFile()&&entry.name.endsWith('.apk'))unlinkSync(resolve(downloads,entry.name));
