import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const origin = 'http://127.0.0.1:4185';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4185','--strictPort'], {stdio:'inherit'});
let stopped = false;
server.on('exit',()=>{stopped=true;});
try {
 let ready = false;
 for(let i=0;i<100;i++) {
  if(stopped)throw new Error('Preview server exited before readiness');
  try { if((await fetch(origin)).ok){ready=true;break;} } catch {}
  await delay(200);
 }
 if(!ready)throw new Error('Preview server did not become ready');
 for(const script of ['scripts/check-corporate.mjs','scripts/check-logistics-journey.mjs','scripts/check-festival-experiences.mjs']){
  const child=spawn(process.execPath,[script],{stdio:'inherit',env:{...process.env,CORPORATE_TEST_URL:origin}});
  const exit=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('exit',resolve);});
  if(exit!==0)throw new Error('Browser validation failed: '+script+' '+exit);
 }
} finally {server.kill('SIGTERM');}
