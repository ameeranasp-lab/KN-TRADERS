import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Public Supabase/Firebase keys are allowed; privileged credentials are not. */
export function credentialKinds(source) {
 const kinds=new Set();
 if(/\bsb_secret_[A-Za-z0-9_-]{16,}/.test(source))kinds.add('Supabase secret');
 if(/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----(?:\\n|\r?\n)[A-Za-z0-9+/=\\\r\n]{32,}-----END (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(source))kinds.add('private key');
 if(/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/.test(source))kinds.add('AWS credential');
 for(const token of source.matchAll(/\b(eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]+)\b/g)){
  try{
   const payload=JSON.parse(Buffer.from(token[1].split('.')[1],'base64url').toString('utf8'));
   if(['service_role','postgres','supabase_admin'].includes(payload.role))kinds.add('privileged JWT');
  }catch{/* Not a JWT payload. */}
 }
 return [...kinds];
}
async function files(directory) {
 const out=[];
 for(const entry of await readdir(directory,{withFileTypes:true})){
  const path=resolve(directory,entry.name);
  if(entry.isDirectory())out.push(...await files(path));
  else if(/\.(?:js|html|json|map|webmanifest)$/.test(entry.name))out.push(path);
 }
 return out;
}
export async function checkClientSecrets(directory='dist') {
 const violations=[];
 for(const file of await files(directory)) {
  const kinds=credentialKinds(await readFile(file,'utf8'));
  if(kinds.length)violations.push({file,kinds});
 }
 if(violations.length)throw new Error('Privileged credentials detected in client output: '+violations.map(v=>v.file+' ('+v.kinds.join(', ')+')').join('; '));
 return true;
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 await checkClientSecrets();
 console.log('Client credential guard passed. This pattern scan does not replace an applied backend-permission audit.');
}
