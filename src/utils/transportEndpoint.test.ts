// Exercise the actual edge handler with Deno and outbound services replaced.
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readTariff, calculateFare } from '../../supabase/functions/transport-quote/fare';
let handler: (request: Request) => Promise<Response>;
const env: Record<string,string> = {};
const getUser = vi.fn(); const rpc = vi.fn(); const requestRoute = vi.fn();
beforeEach(() => {
  for (const key of Object.keys(env)) delete env[key];
  vi.resetAllMocks();
  Object.assign(env, {TRANSPORT_QUOTES_ENABLED:'true',GOOGLE_ROUTES_API_KEY:'test-only',TRANSPORT_DEPOT_PLACE_ID:'test-depot',TRANSPORT_BASE_INR:'0',TRANSPORT_PER_KM_INR:'10',TRANSPORT_MINIMUM_INR:'0',TRANSPORT_FREE_KM:'0',TRANSPORT_DISTANCE_MULTIPLIER:'1'});
  getUser.mockResolvedValue({data:{user:{id:'test'}},error:null});
  rpc.mockResolvedValue({data:true,error:null});
  const source = readFileSync('supabase/functions/transport-quote/index.ts','utf8').replace(/^import .*;\n/gm,'');
  const js = ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
  new Function('Deno','createClient','readTariff','calculateFare','fetch',js)(
    {env:{get:(key:string)=>env[key]},serve:(h:typeof handler)=>{handler=h;}},
    ()=>({auth:{getUser},rpc}),readTariff,calculateFare,requestRoute);
});
const request = () => new Request('https://example.test/transport-quote',{method:'POST',headers:{authorization:'Bearer signed-user','content-type':'application/json'},body:JSON.stringify({address:'Example Road 12',city:'Delhi',state:'Delhi',pincode:'110001'})});
describe('transport edge endpoint',()=>{
  it('does not call Google before all configuration is approved',async()=>{
    delete env.TRANSPORT_DEPOT_PLACE_ID;
    expect(await (await handler(request())).json()).toMatchObject({status:'pending'});
    expect(requestRoute).not.toHaveBeenCalled();
  });
  it('rejects unauthenticated users and exhausted quotas before routing',async()=>{
    getUser.mockResolvedValueOnce({data:{user:null},error:new Error('expired')});
    expect((await handler(request())).status).toBe(401);
    rpc.mockResolvedValueOnce({data:false,error:null});
    expect((await handler(request())).status).toBe(429);
    expect(requestRoute).not.toHaveBeenCalled();
  });
  it('uses Google distance and the server tariff, with pending fallback on failures',async()=>{
    requestRoute.mockResolvedValueOnce(new Response(JSON.stringify({routes:[{distanceMeters:12550}]}),{status:200}));
    expect(await (await handler(request())).json()).toMatchObject({status:'estimate',fee:125.5,distanceKm:12.6});
    expect(JSON.parse(requestRoute.mock.calls[0][1].body).origin).toEqual({placeId:'test-depot'});
    requestRoute.mockRejectedValueOnce(new Error('timeout'));
    expect(await (await handler(request())).json()).toMatchObject({status:'pending'});
    requestRoute.mockResolvedValueOnce(new Response(JSON.stringify({routes:[]})));
    expect(await (await handler(request())).json()).toMatchObject({status:'pending'});
  });
});
