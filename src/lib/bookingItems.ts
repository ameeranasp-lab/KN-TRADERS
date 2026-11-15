import { resolveRateSelection, getEstimateRate, calculateItemValue } from '../utils/pricingCalculator';
import { parseQuantity, canEstimate } from './scrapUx';
export type BookingItemDraft={category:string;material:string;quantity:string;estimatedValue?:number;rateId?:string;grade?:string;unit?:string};
/** Customer-side data integrity. Server validation remains a separate release requirement. */
export function serializeBookingItems(items:BookingItemDraft[]) {
 if(!items.length || items.length>100)throw new Error('Add between 1 and 100 materials.');
 return items.map((item,index)=>{
  const direct=resolveRateSelection(item.category,item.material);
  const selected=direct?.id===item.material?direct:resolveRateSelection(item.category,item.rateId || item.material,item.grade,item.unit);
  if(selected && item.rateId && direct?.id!==item.material && selected.material!==item.material)throw new Error('Material identity changed. Select the material again.');
  if(!selected)throw new Error('Select a current catalogue material and grade for item '+(index+1)+'.');
  const unit=selected.unit,quantity=parseQuantity(item.quantity,unit);
  if(quantity===null || quantity<=0)throw new Error('Enter a valid positive quantity for '+item.material+'. Pieces require whole numbers.');
  const rate=getEstimateRate(item.category,selected.id);
  const priced=canEstimate(rate);
  return {rate_id:selected.id,grade:selected.grade || '',category:selected.category,material:selected.material,unit,quantity,weight:quantity,
   rate:priced?rate:null,estimatedValue:priced?calculateItemValue(selected.category,selected.id,item.quantity):0,
   quote_required:!priced};
 });
}
