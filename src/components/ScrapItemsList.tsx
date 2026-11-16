import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Package, Plus } from "lucide-react";
import { useScrapExperience } from "./scrap/ScrapExperience";
import { resolveRateSelection, calculateItemValue } from "@/utils/pricingCalculator";
import { rateLabel } from '@/lib/rateIdentity';
import { parseQuantity } from "@/lib/scrapUx";
import { canEstimateRate } from '@/lib/rateFreshness';

interface ScrapItem { id:string;material:string;category:string;quantity:string;estimatedValue:number }
interface Props {
 scrapItems:ScrapItem[];
 onAddItem:()=>void;
 onUpdateItem:(id:string,field:keyof ScrapItem,value:string)=>void;
 onRemoveItem:(id:string)=>void;
}
export default function ScrapItemsList({scrapItems,onAddItem,onUpdateItem,onRemoveItem}:Props) {
 const {rates,ratesLoading,ratesError}=useScrapExperience();
 const categories=[...new Set(rates.map(rate=>rate.category))];
 return <div className="space-y-4">
  <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold flex items-center gap-2"><Package className="h-4 w-4" aria-hidden="true"/>Scrap materials</h3><Button type="button" variant="outline" size="sm" disabled={ratesLoading || !rates.length || scrapItems.length>=100} onClick={onAddItem}><Plus className="h-4 w-4 mr-2" aria-hidden="true"/>Add Item</Button></div>
  {ratesLoading && <p role="status" className="text-sm text-muted-foreground">Loading material catalogue…</p>}
  {ratesError && <p role="alert" className="text-sm text-destructive">{ratesError}</p>}
  {!ratesLoading && !rates.length && <p className="text-sm text-muted-foreground">The catalogue is unavailable. <a className="underline" href="https://wa.me/919497871067">Ask our team for a quote</a>.</p>}
  {!scrapItems.length && rates.length>0 && <div className="text-center p-6 rounded-lg border border-dashed"><p className="text-muted-foreground mb-3">Add the materials you would like assessed.</p><Button type="button" variant="outline" onClick={onAddItem}>Add First Item</Button></div>}
  {scrapItems.map((item,index)=>{
   const rate=resolveRateSelection(item.category,item.material);
   const unit=rate?.unit || 'kg';
   const invalid=parseQuantity(item.quantity,unit)===null;
   return <div key={item.id} className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 border rounded-lg bg-card items-end">
    <div className="space-y-2 min-w-0"><Label htmlFor={item.id+'-category'}>Category</Label><Select value={item.category} onValueChange={value=>onUpdateItem(item.id,'category',value)}><SelectTrigger id={item.id+'-category'}><SelectValue placeholder="Category"/></SelectTrigger><SelectContent>{categories.map(category=><SelectItem key={category} value={category}>{category}</SelectItem>)}</SelectContent></Select></div>
    <div className="space-y-2 min-w-0"><Label htmlFor={item.id+'-material'}>Material and grade</Label><Select value={rate?.id || ''} disabled={!item.category} onValueChange={value=>onUpdateItem(item.id,'material',value)}><SelectTrigger id={item.id+'-material'}><SelectValue placeholder="Material and grade"/></SelectTrigger><SelectContent>{rates.filter(rate=>rate.category===item.category).map(rate=><SelectItem key={rate.id} value={rate.id}>{rateLabel(rate)}</SelectItem>)}</SelectContent></Select></div>
    <div className="space-y-2 min-w-0"><Label htmlFor={item.id+'-quantity'}>Quantity ({unit})</Label><Input id={item.id+'-quantity'} inputMode={unit==='piece'?'numeric':'decimal'} placeholder="Quantity (kg/pieces)" value={item.quantity} disabled={!item.material} onChange={event=>onUpdateItem(item.id,'quantity',event.target.value)} aria-invalid={invalid} aria-describedby={invalid?item.id+'-error':undefined}/>{invalid&&<p id={item.id+'-error'} className="text-xs text-destructive">Use a positive quantity; pieces must be whole numbers.</p>}</div>
    <output aria-label={'Estimate for material '+(index+1)} className="text-sm font-semibold min-h-11 flex items-center">{rate && canEstimateRate(rate) && !invalid ? calculateItemValue(rate.category,rate.id,item.quantity).toLocaleString('en-IN',{style:'currency',currency:'INR'}) : 'Request current quote'}</output>
    <Button type="button" variant="outline" aria-label={'Remove material '+(index+1)} onClick={()=>onRemoveItem(item.id)}>Remove</Button>
   </div>;
  })}
 </div>;
}
