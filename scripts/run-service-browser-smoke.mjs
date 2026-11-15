/** Starts a local test-only Vite build and closes it after the intercepted browser check. */
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
const origin='http://127.0.0.1:5175';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5175','--strictPort'],{stdio:['ignore','ignore','inherit'],env:{...process.env,VITE_SERVICE_REQUESTS_ENABLED:'true',VITE_TURNSTILE_SITE_KEY:'local-test-only'}});
let stopped=false;server.on('exit',()=>{stopped=true;});
try{
 let ready=false;
 for(let i=0;i<100;i++){if(stopped)throw new Error('Test Vite server exited');try{if((await fetch(origin)).ok){ready=true;break;}}catch{}await delay(200);}
 if(!ready)throw new Error('Test Vite server was not ready');
 const child=spawn(process.execPath,['scripts/smoke-service-journeys.mjs'],{stdio:['ignore','pipe','inherit'],env:{...process.env,SERVICE_SMOKE_BASE_URL:origin}});let output='';child.stdout.on('data',chunk=>{output+=chunk;});
 const code=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('exit',resolve);});
 await mkdir('test-results',{recursive:true});await writeFile('test-results/service-journeys.json',output);
 if(code!==0)throw new Error(`Service browser check failed (${code})`);
 const evidence=JSON.parse(output);console.log(`Passed ${evidence.cases.length} local service journeys; all providers intercepted.`);
}finally{server.kill('SIGTERM');}
