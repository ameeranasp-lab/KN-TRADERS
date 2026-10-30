import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { beforeEach, describe, expect, it, vi } from 'vitest';
let handler:(req:Request)=>Promise<Response>;
const gateway=vi.fn();
let content:string;
beforeEach(()=>{
 vi.resetAllMocks();content=JSON.stringify({items:[{category:'Metal',material:'Unconfirmed mixed material',estimatedWeight:5000,estimatedPrice:999999,ratePerKg:25,confidence:'medium',description:'Possible wire'}],overallDescription:'Preliminary',tips:'Ask for inspection'});
 gateway.mockImplementation(async()=>new Response(JSON.stringify({choices:[{message:{content}}]})));
 const query={select:()=>query,eq:()=>query,order:async()=>({data:[{category:'Metal',material:'Copper',rate:200,unit:'kg'}],error:null})};
 const source=readFileSync('supabase/functions/analyze-scrap-photo/index.ts','utf8').replace(/^import .*;\n/gm,'');
 const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
 new Function('Deno','createClient','fetch','serve',js)({env:{get:(key:string)=>key==='SUPABASE_URL'?'https://example.supabase.co':'synthetic-only'}},()=>({from:()=>query}),gateway,(h:typeof handler)=>{handler=h;});
});
const request=(imageUrl='https://example.supabase.co/storage/v1/object/sign/scrap-photos/test.jpg?token=synthetic')=>new Request('https://example.test/photo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({imageUrl})});
describe('preliminary photo suggestions never manufacture a valuation',()=>{
 it('discards model-supplied weight, rate and price even for an unknown suggested material',async()=>{
  const result=await (await handler(request())).json();
  expect(result.items[0]).toMatchObject({estimatedWeight:null,ratePerKg:null,estimatedPrice:null,requiresHumanReview:true});
  expect(result.totalEstimate).toBeNull();
  const prompt=JSON.parse(gateway.mock.calls[0][1].body).messages[0].content;
  expect(prompt).toContain('Never estimate or supply those values');expect(prompt).not.toContain('₹200');
 });
 it('rejects outside photo URLs and does not claim analysis success for malformed output',async()=>{
  expect((await handler(request('https://outside.test/image.jpg'))).status).toBe(400);expect(gateway).not.toHaveBeenCalled();
  content='not JSON';const response=await handler(request());expect(response.status).toBe(502);expect(await response.json()).toHaveProperty('error');
 });
});
