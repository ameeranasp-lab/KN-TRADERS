import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

type Enquiry = Database['public']['Tables']['business_enquiries']['Row'];
type History = Database['public']['Tables']['business_enquiry_history']['Row'];
const statuses = ['new','reviewing','contacted','closed'];
const pageSize=20;
export default function BusinessEnquiries() {
  const generation=useRef(0);
  const [rows,setRows]=useState<Enquiry[]>([]);
  const [history,setHistory]=useState<Record<string,History[]>>({});
  const [division,setDivision]=useState('all');
  const [status,setStatus]=useState('all');
  const [search,setSearch]=useState('');
  const [page,setPage]=useState(0);
  const [count,setCount]=useState(0);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [saving,setSaving]=useState('');
  const load=useCallback(async()=>{
    const current=++generation.current;
    setBusy(true);setError('');
    try {
      let query=supabase.from('business_enquiries').select('*',{count:'exact'}).order('created_at',{ascending:false}).range(page*pageSize,(page+1)*pageSize-1);
      if(division!=='all')query=query.eq('division',division);
      if(status!=='all')query=query.eq('status',status);
      const term=search.trim().replace(/[^a-zA-Z0-9 @+._-]/g,'').slice(0,100);
      if(term)query=query.or(`reference.ilike.%${term}%,name.ilike.%${term}%,phone.ilike.%${term}%,company.ilike.%${term}%,email.ilike.%${term}%`);
      const {data,error:failure,count:total}=await query;
      if(current!==generation.current)return;
      if(failure)throw failure;
      setRows(data||[]);setCount(total||0);
    } catch { if(current!==generation.current)return;setRows([]);setError('Could not load private enquiries. Check the migration and your administrator access.'); }
    finally {if(current===generation.current)setBusy(false);}
  },[division,status,page,search]);
  useEffect(()=>{void load();const timer=window.setInterval(()=>{if(document.visibilityState==='visible')void load();},30000);return()=>window.clearInterval(timer);},[load]);
  async function update(row:Enquiry,next:string) {
    setSaving(row.id);setError('');
    try {
      const {data,error:failure}=await supabase.from('business_enquiries').update({status:next}).eq('id',row.id).select('id').single();
      if(failure||!data)throw failure;
      setHistory(h=>{const copy={...h};delete copy[row.id];return copy;});
      await load();
    } catch {setError('Status update was not confirmed. Please refresh before retrying.');}
    finally {setSaving('');}
  }
  async function showHistory(id:string) {
    const {data,error:failure}=await supabase.from('business_enquiry_history').select('*').eq('enquiry_id',id).order('created_at',{ascending:false}).limit(50);
    if(failure){setError('Status history could not be loaded.');return;}
    setHistory(h=>({...h,[id]:data||[]}));
  }
  return <Card><CardHeader><CardTitle>Private business enquiries</CardTitle><p className="text-sm text-muted-foreground">Stored enquiries only. A status change does not send a notification or confirm a booking.</p></CardHeader><CardContent className="space-y-5">
    <div className="grid sm:grid-cols-3 gap-4"><div><Label htmlFor="admin-division">Division</Label><select id="admin-division" className="w-full border rounded-md p-3 bg-background" value={division} onChange={e=>{setDivision(e.target.value);setPage(0);}}><option value="all">All divisions</option>{['LOGISTICS','REAL_ESTATE','CORPORATE','INTERNATIONAL'].map(d=><option key={d}>{d}</option>)}</select></div><div><Label htmlFor="admin-enquiry-status">Status</Label><select id="admin-enquiry-status" className="w-full border rounded-md p-3 bg-background" value={status} onChange={e=>{setStatus(e.target.value);setPage(0);}}><option value="all">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></div><div className="flex items-end"><Button variant="outline" disabled={busy} onClick={()=>void load()}>Refresh enquiries</Button></div></div>
    <div><Label htmlFor="enquiry-search">Search reference, customer or company</Label><Input id="enquiry-search" value={search} maxLength={100} onChange={e=>{setSearch(e.target.value);setPage(0);}} /></div>
    <p className="text-sm text-muted-foreground">{rows.filter(row=>row.status==='new').length} new requests on this page · refreshed every 30 seconds while open</p>
    {error&&<p role="alert" className="text-destructive text-sm">{error}</p>}
    <p role="status" className="text-sm text-muted-foreground">{busy?'Loading enquiries…':error?'Results unavailable':`${count} stored enquiries match these filters.`}</p>
    {!busy&&!error&&rows.length===0&&<p>No enquiries match these filters.</p>}
    {rows.map(row=><article key={row.id} className="border rounded-xl p-5 space-y-4"><div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">{row.reference} · {row.division.replace(/_/g,' ')}</h3><p className="text-xs text-muted-foreground">Received {new Date(row.created_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</p></div><div><Label htmlFor={`status-${row.id}`}>Review status</Label><select id={`status-${row.id}`} className="ml-3 p-2 border rounded-md bg-background" disabled={!!saving||busy} value={row.status} onChange={e=>void update(row,e.target.value)}>{statuses.map(s=><option key={s}>{s}</option>)}</select></div></div><p className="text-sm break-words">{row.name} {row.company&&`· ${row.company}`} · <a className="underline" href={`tel:${row.phone.replace(/[^+\d]/g,'')}`}>{row.phone}</a> {row.email&&<>· {row.email}</>}</p><details><summary className="cursor-pointer py-2 font-medium text-sm">Requirement and consent</summary><dl className="grid sm:grid-cols-2 gap-4 text-sm mt-4">{Object.entries(row.details||{}).filter(([,v])=>v).map(([key,value])=><div key={key}><dt className="text-muted-foreground">{key}</dt><dd className="whitespace-pre-wrap break-words">{String(value)}</dd></div>)}</dl><p className="text-xs text-muted-foreground mt-4">Consent: {row.consent_version} · {new Date(row.consent_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</p></details><Button variant="outline" size="sm" onClick={()=>void showHistory(row.id)}>Load status history</Button>{history[row.id]&&<ul className="text-xs space-y-2">{history[row.id].length===0?<li>No status changes recorded.</li>:history[row.id].map(h=><li key={h.id}>{h.old_status} → {h.new_status} · {new Date(h.created_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST · Staff {h.actor_id||'removed account'}</li>)}</ul>}</article>)}
    <div className="flex gap-4 items-center"><Button variant="outline" disabled={page===0||busy} onClick={()=>setPage(p=>p-1)}>Previous page</Button><span className="text-sm">Page {page+1}</span><Button variant="outline" disabled={(page+1)*pageSize>=count||busy} onClick={()=>setPage(p=>p+1)}>Next page</Button></div>
  </CardContent></Card>;
}
