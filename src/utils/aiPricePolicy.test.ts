import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { beforeEach, describe, expect, it, vi } from 'vitest';
let handler:(req:Request)=>Promise<Response>;
const gateway=vi.fn(),equal=vi.fn();
let rateError:unknown=null;
beforeEach(()=>{
 vi.resetAllMocks();rateError=null;
 const query={select:()=>query,eq:equal,order:async()=>({data:[{material:'Copper',category:'Metal',rate:200,unit:'kg',description:'Wire'}],error:rateError})};
 equal.mockReturnValue(query);
 gateway.mockImplementation(async()=>new Response('data: [DONE]\n\n',{headers:{'Content-Type':'text/event-stream'}}));
 const source=readFileSync('supabase/functions/ai-price-chat/index.ts','utf8').replace(/^import .*;\n/gm,'');
 const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
 new Function('Deno','createClient','fetch',js)({env:{get:()=> 'synthetic-only'},serve:(h:typeof handler)=>{handler=h;}},()=>({from:()=>query}),gateway);
});
const request=()=>new Request('https://example.test/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:'How much for copper?'}]})});
describe('assistant company facts',()=>{
 it('uses active indicative rates and forbids invented prices, fees, weights or confirmed pickups',async()=>{
  expect((await handler(request())).status).toBe(200);
  expect(equal).toHaveBeenCalledWith('is_active',true);
  const prompt=JSON.parse(gateway.mock.calls[0][1].body).messages[0].content;
  expect(prompt).toContain('PUBLIC INDICATIVE RATES');
  expect(prompt).toContain('not a confirmed pickup');
  expect(prompt).toContain('Do not guess weight');
  expect(prompt).not.toMatch(/₹10|book a free pickup|TODAY'S OFFICIAL/);
 });
 it('does not call a paid model if current rates cannot be loaded',async()=>{
  rateError={message:'private failure'};expect((await handler(request())).status).toBe(503);
  expect(gateway).not.toHaveBeenCalled();
 });
});
