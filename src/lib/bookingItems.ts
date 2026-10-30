import { scrapRates, getRateUnit, calculateItemValue } from '../utils/pricingCalculator';
import { parseQuantity, canEstimate } from './scrapUx';
export type BookingItemDraft={category:string;material:string;quantity:string;estimatedValue?:number};
/** Customer-side data integrity. Server validation remains a separate release requirement. */
export function serializeBookingItems(items:BookingItemDraft[]) {
 if(!items.length || items.length>100)throw new Error('Add between 1 and 100 materials.');
 return items.map((item,index)=>{
  if(!Object.prototype.hasOwnProperty.call(scrapRates,item.category) ||
    !Object.prototype.hasOwnProperty.call(scrapRates[item.category],item.material))throw new Error('Select a current catalogue material for item '+(index+1)+'.');
  const unit=getRateUnit(item.material),quantity=parseQuantity(item.quantity,unit);
  if(quantity===null || quantity<=0)throw new Error('Enter a valid positive quantity for '+item.material+'. Pieces require whole numbers.');
  const rate=scrapRates[item.category][item.material];
  const priced=canEstimate(rate);
  return {category:item.category,material:item.material,unit,quantity,weight:quantity,
   rate:priced?rate:null,estimatedValue:priced?calculateItemValue(item.category,item.material,item.quantity):0,
   quote_required:!priced};
 });
}
