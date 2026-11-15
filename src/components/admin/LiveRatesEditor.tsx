import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, IndianRupee, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { publicRatesClient } from '@/lib/publicRatesClient';
import { toast } from "sonner";

interface Row {
  id: string;
  category: string;
  material: string;
  grade: string;
  valid_until: string | null;
  updated_at: string;
  rate: number;
  unit: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

export interface RatePublicationDraft { rate:string;grade:string;validUntil:string }
export function publicationExpiryInput(value:string|null|undefined) {
  if(!value || !Number.isFinite(Date.parse(value)))return '';
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(value));
  const part=(name:string)=>parts.find(item=>item.type===name)?.value || '';
  return `${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}`;
}
export function validateRatePublication(draft:RatePublicationDraft,now=Date.now(),originalExpiry?:string|null) {
  const text=draft.rate.trim(),rate=Number(text),grade=draft.grade.trim();
  if(!/^\d+(?:\.\d{1,6})?$/.test(text) || !Number.isFinite(rate) || rate<0 || rate>Number.MAX_SAFE_INTEGER)throw new Error('Enter a finite, nonnegative price with up to six decimal places. Use 0 only for quote-required material.');
  if(grade.length>120)throw new Error('Keep the grade within 120 characters, or leave it blank when unknown.');
  const expiry=draft.validUntil.trim();
  let valid_until:string|null=null;
  if(expiry){
    if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(expiry))throw new Error('Choose a valid expiry date and time in IST.');
    const parsed=new Date(`${expiry}:00+05:30`);
    if(!Number.isFinite(parsed.getTime()) || publicationExpiryInput(parsed.toISOString())!==expiry)throw new Error('Choose a valid expiry date and time in IST.');
    valid_until=originalExpiry && publicationExpiryInput(originalExpiry)===expiry?originalExpiry:parsed.toISOString();
    if(Date.parse(valid_until)<=now)throw new Error('Expiry must be in the future. Choose a new expiry or clear it to use the 24-hour calculator safeguard.');
  }
  return {rate,grade,valid_until};
}
const rowDraft=(row:Row):RatePublicationDraft=>({rate:String(row.rate),grade:row.grade || '',validUntil:publicationExpiryInput(row.valid_until)});
const rowName=(row:Row)=>row.material+(row.grade?' · '+row.grade:' · grade unspecified');
const emptyDraft = { category: "", material: "", grade:"",rate: "",validUntil:"", unit: "kg", description: "" };
const rowColumns='id,category,material,grade,rate,unit,description,sort_order,is_active,updated_at,valid_until';

export default function LiveRatesEditor() {
  const [rows, setRows] = useState<Row[]>([]);
  const [edits, setEdits] = useState<Record<string, RatePublicationDraft>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  const [loadError,setLoadError]=useState('');
  const mutating=useRef(false);

  const load = useCallback(async () => {
    setLoading(true);setLoadError('');
    try {
      const {data,error}=await publicRatesClient.from('live_scrap_rates').select(rowColumns).order('sort_order',{ascending:true});
      if(error || !Array.isArray(data))throw new Error('unavailable');
      setRows(data.map(row=>({...row,rate:Number(row.rate)})));setEdits({});
    }catch{setRows([]);setLoadError('Rates could not be loaded. Retry after confirming the grade/publication migration and your administrator access.');}
    finally{setLoading(false);}
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const dirty = Object.keys(edits).filter((id) => {
    const row = rows.find((r) => r.id === id);
    if(!row)return false;
    const edit=edits[id],base=rowDraft(row);
    return edit.rate.trim()==='' || !Number.isFinite(Number(edit.rate)) || Number(edit.rate)!==row.rate || edit.grade.trim()!==base.grade || edit.validUntil!==base.validUntil;
  });
  const editRow=(row:Row,key:keyof RatePublicationDraft,value:string)=>setEdits(current=>({...current,[row.id]:{...(current[row.id] || rowDraft(row)),[key]:value}}));

  const saveAll = async () => {
    if(!dirty.length || mutating.current)return;
    let publications:{id:string;value:ReturnType<typeof validateRatePublication>}[];
    try {publications=dirty.map(id=>({id,value:validateRatePublication(edits[id],Date.now(),rows.find(row=>row.id===id)?.valid_until)}));}
    catch(error){return toast.error(error instanceof Error?error.message:'Review the rate, grade and expiry.');}
    mutating.current=true;setSaving(true);
    try {
      const results=await Promise.allSettled(publications.map(async publication=>{
        // Only the database publication trigger owns updated_at.
        const {data,error}=await publicRatesClient.from('live_scrap_rates').update(publication.value).eq('id',publication.id).select(rowColumns).single();
        if(error || !data || data.id!==publication.id)throw new Error('unconfirmed');
        return {...data,rate:Number(data.rate)};
      }));
      const saved=results.flatMap(result=>result.status==='fulfilled'?[result.value]:[]);
      const ids=new Set(saved.map(row=>row.id));
      setRows(current=>current.map(row=>saved.find(value=>value.id===row.id) || row));
      setEdits(current=>Object.fromEntries(Object.entries(current).filter(([id])=>!ids.has(id))));
      if(saved.length===publications.length)toast.success(`${saved.length} rate publication${saved.length===1?'':'s'} saved. Public tools use the recorded grade and expiry.`);
      else toast.error(`Saved ${saved.length} of ${publications.length} changes. Unsaved edits remain for retry; check administrator access and duplicate material/grade/unit records.`);
    }finally{mutating.current=false;setSaving(false);}
  };

  const toggleActive = async (row: Row) => {
    if(mutating.current)return;
    mutating.current=true;setSaving(true);
    try {
      const {data,error}=await publicRatesClient.from('live_scrap_rates').update({is_active:!row.is_active}).eq('id',row.id).select('id,is_active').single();
      if(error || !data || data.id!==row.id)throw new Error('unconfirmed');
      setRows(current=>current.map(item=>item.id===row.id?{...item,is_active:data.is_active}:item));
      toast.success(data.is_active?`${rowName(row)} is visible. Its existing freshness still applies.`:`${rowName(row)} hidden from public tools.`);
    }catch{toast.error('Visibility could not be confirmed. Retry or check administrator access.');}
    finally{mutating.current=false;setSaving(false);}
  };

  const remove = async (row: Row) => {
    if(mutating.current)return;
    mutating.current=true;setSaving(true);
    try {
      const {data,error}=await publicRatesClient.from('live_scrap_rates').delete().eq('id',row.id).select('id').single();
      if(error || !data || data.id!==row.id)throw new Error('unconfirmed');
      setRows(current=>current.filter(item=>item.id!==row.id));
      setEdits(current=>Object.fromEntries(Object.entries(current).filter(([id])=>id!==row.id)));
      toast.success(`${rowName(row)} removed.`);
    }catch{toast.error('Deletion could not be confirmed. Published history may prevent deletion; use Hide to retain the record.');}
    finally{mutating.current=false;setSaving(false);}
  };

  const addItem = async () => {
    if(mutating.current)return;
    if(!draft.material.trim() || !draft.category.trim() || !['kg','piece','tonne'].includes(draft.unit))return toast.error('Category, material and a supported unit are required.');
    let publication:ReturnType<typeof validateRatePublication>;
    try{publication=validateRatePublication(draft);}catch(error){return toast.error(error instanceof Error?error.message:'Review the rate, grade and expiry.');}
    mutating.current=true;setSaving(true);
    try {
    const {data,error}=await publicRatesClient.from('live_scrap_rates').insert({
      category: draft.category.trim(),
      material: draft.material.trim(),
      ...publication,
      unit: draft.unit,
      description: draft.description.trim(),
      sort_order: (rows[rows.length - 1]?.sort_order ?? 0) + 1,
    }).select(rowColumns).single();
    if(error || !data)throw new Error(error?.code==='23505'?'duplicate':'unconfirmed');
    setRows(current=>[...current,{...data,rate:Number(data.rate)}].sort((a,b)=>a.sort_order-b.sort_order));
    toast.success(`${data.material}${data.grade?' · '+data.grade:''} added with its recorded expiry.`);
    setDraft(emptyDraft);
    }catch(error){toast.error(error instanceof Error&&error.message==='duplicate'?'That material, grade and unit already exists. Edit the existing record.':'The new rate was not confirmed. Your draft is unchanged; retry or check administrator access.');}
    finally{mutating.current=false;setSaving(false);}
  };

  return (
    <Card className="mb-8">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-primary" />
            Price Control
          </CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Publish indicative rates by material and grade. The database records the publication time; public tools apply the recorded expiry.
          </p>
        </div>
        <Button onClick={saveAll} disabled={saving || !dirty.length} className="min-h-[44px]">
          <Save className="mr-2 h-4 w-4" />
          {saving ? "Saving…" : dirty.length ? `Save ${dirty.length} change${dirty.length > 1 ? "s" : ""}` : "Save changes"}
        </Button>
      </CardHeader>

      <CardContent className="space-y-6">
        <p className="text-sm text-muted-foreground">Leave an unknown grade blank. A blank expiry uses the 24-hour calculator safeguard. To republish an unchanged price, deliberately choose a new future expiry. Visibility changes do not refresh a price; 0 means a current quote is required.</p>
        {loadError&&<div role="alert" className="space-y-3 text-sm text-destructive"><p>{loadError}</p><Button type="button" variant="outline" onClick={()=>void load()} disabled={saving}>Retry loading rates</Button></div>}
        {loading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Loading prices…</p>
        ) : (
          <div className="space-y-2">
            {rows.map((row) => {
              const value = edits[row.id] ?? rowDraft(row);
              const changed = dirty.includes(row.id);
              return (
                <div
                  key={row.id}
                  className={`flex flex-col gap-3 rounded-lg border p-3 ${
                    changed ? "border-primary bg-primary/5" : "border-border"
                  } ${row.is_active ? "" : "opacity-60"}`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{row.material}</span>
                      <Badge variant="outline">{row.category}</Badge>
                      <Badge variant="secondary">{row.grade || 'Grade unspecified'}</Badge>
                      {!row.is_active && <Badge variant="secondary">Hidden</Badge>}
                    </div>
                    {row.description && (
                      <p className="mt-1 truncate text-xs text-muted-foreground">{row.description}</p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">Recorded update: {new Date(row.updated_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST. {row.valid_until?`Recorded expiry: ${new Date(row.valid_until).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST.`:'No explicit expiry recorded.'}</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(8rem,0.7fr)_minmax(10rem,1fr)_minmax(14rem,1fr)_auto]">
                    <div className="space-y-1 min-w-0">
                      <Label htmlFor={`rate-${row.id}`} className="text-xs">Price (₹/{row.unit})</Label>
                      <Input
                        id={`rate-${row.id}`}
                        type="number"
                        min={0}
                        step="any"
                        inputMode="decimal"
                        value={value.rate}
                        onChange={event=>editRow(row,'rate',event.target.value)}
                        disabled={saving}
                        className="w-full min-w-0"
                        aria-label={`Price for ${rowName(row)}`}
                      />
                    </div>
                    <div className="space-y-1 min-w-0"><Label htmlFor={`grade-${row.id}`} className="text-xs">Grade (blank if unknown)</Label><Input id={`grade-${row.id}`} value={value.grade} maxLength={120} disabled={saving} onChange={event=>editRow(row,'grade',event.target.value)} className="w-full min-w-0" aria-label={`Grade for ${rowName(row)}`} /></div>
                    <div className="space-y-1 min-w-0"><Label htmlFor={`expiry-${row.id}`} className="text-xs">Expiry date and time (IST)</Label><Input id={`expiry-${row.id}`} type="datetime-local" value={value.validUntil} disabled={saving} onChange={event=>editRow(row,'validUntil',event.target.value)} className="w-full min-w-0" aria-label={`Expiry in IST for ${rowName(row)}`} /></div>
                    <div className="flex items-end gap-2">
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      onClick={() => toggleActive(row)}
                      disabled={saving}
                      aria-label={row.is_active ? `Hide ${rowName(row)}` : `Show ${rowName(row)}`}
                    >
                      {row.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      onClick={() => remove(row)}
                      disabled={saving}
                      aria-label={`Delete ${rowName(row)}`}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="rounded-lg border border-dashed border-border p-4">
          <p className="mb-3 text-sm font-medium">Add a new item</p>
          <fieldset disabled={saving || loading || !!loadError} className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="new-category" className="text-xs">Category</Label>
              <Input id="new-category" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} placeholder="Metal" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-material" className="text-xs">Item</Label>
              <Input id="new-material" value={draft.material} onChange={(e) => setDraft({ ...draft, material: e.target.value })} placeholder="Brass" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-grade" className="text-xs">Grade (blank if unknown)</Label>
              <Input id="new-grade" value={draft.grade} maxLength={120} onChange={event=>setDraft({...draft,grade:event.target.value})} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-rate" className="text-xs">Price (₹)</Label>
              <Input id="new-rate" type="number" min={0} step="any" value={draft.rate} onChange={(e) => setDraft({ ...draft, rate: e.target.value })} />
            </div>
            <div className="space-y-1 min-w-0">
              <Label htmlFor="new-expiry" className="text-xs">Expiry date and time (IST, optional)</Label>
              <Input id="new-expiry" type="datetime-local" value={draft.validUntil} onChange={event=>setDraft({...draft,validUntil:event.target.value})} className="w-full min-w-0" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-unit" className="text-xs">Unit</Label>
              <select id="new-unit" value={draft.unit} onChange={event=>setDraft({...draft,unit:event.target.value})} className="min-h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="kg">kg</option><option value="piece">piece</option><option value="tonne">tonne</option></select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-desc" className="text-xs">Note (optional)</Label>
              <Input id="new-desc" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Clean, no fittings" />
            </div>
          </fieldset>
          <Button onClick={addItem} disabled={saving || loading || !!loadError} variant="outline" className="mt-3 min-h-[44px]">
            <Plus className="mr-2 h-4 w-4" /> Add item
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
