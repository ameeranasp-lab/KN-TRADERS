import { readQuoteCart } from './scrapCatalog';
export const ESTIMATE_STORAGE_KEY='kn-estimate-v1';
export const ESTIMATE_TTL=7*24*60*60*1000;
/** Only catalogue IDs/quantities, never customer details, prices or attachments. */
export function loadEstimateCart(now=Date.now()):Record<string,string> {
 try {
  const raw=localStorage.getItem(ESTIMATE_STORAGE_KEY);
  if(raw) {
   const value:unknown=JSON.parse(raw);
   if(!value || typeof value!=='object' || Array.isArray(value))throw new Error('invalid');
   const record=value as Record<string,unknown>;
   if(record.version!==1 || typeof record.savedAt!=='number' || !Number.isFinite(record.savedAt) || record.savedAt>now || now-record.savedAt>=ESTIMATE_TTL)throw new Error('expired');
   return readQuoteCart(JSON.stringify(record.quantities));
  }
 } catch {try{localStorage.removeItem(ESTIMATE_STORAGE_KEY);}catch{}}
 // Migrate the earlier tab draft once. Old drafts never carried personal details.
 try {const legacy=readQuoteCart(sessionStorage.getItem('kn-quote-cart'));sessionStorage.removeItem('kn-quote-cart');return legacy;} catch{return {};}
}
export function saveEstimateCart(quantities:Record<string,string>,now=Date.now()) {
 const safe=readQuoteCart(JSON.stringify(quantities));
 try{
  if(!Object.keys(safe).length)localStorage.removeItem(ESTIMATE_STORAGE_KEY);
  else localStorage.setItem(ESTIMATE_STORAGE_KEY,JSON.stringify({version:1,savedAt:now,quantities:safe}));
 }catch{/* The cart still works in memory if storage is blocked/full. */}
}
