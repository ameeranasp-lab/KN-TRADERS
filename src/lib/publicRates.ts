import type { ScrapRate } from '../data/scrapRates';
import { normalizeCategory } from './scrapUx';

export type RateRow = {
 id: string; category: string; material: string; rate: number | string | null;
 unit: string; description?: string | null; trend?: string | null; updated_at?: string | null;
};
/** Reject conflicting identities/prices instead of choosing a value silently. */
export function normalizePublishedRates(rows: RateRow[]) {
 const groups = new Map<string, RateRow[]>();
 const conflicts = new Set<string>();
 const ids = new Map<string,string>();
 for(const row of rows) {
  const material=typeof row.material==='string'?row.material.trim():'';
  const key=material.toLocaleLowerCase('en-IN');
  const id=typeof row.id==='string'?row.id.trim():'';
  if((row.rate !== null && (!Number.isFinite(Number(row.rate)) || Number(row.rate) < 0)) || !id || !key || !row.category?.trim() || !['kg','piece','tonne'].includes(row.unit?.trim().toLowerCase())) {
   if(key)conflicts.add(key); continue;
  }
  if(ids.has(id) && ids.get(id)!==key) { conflicts.add(key);conflicts.add(ids.get(id)!); }
  ids.set(id,key);
  groups.set(key,[...(groups.get(key)||[]),row]);
 }
 const rates:ScrapRate[]=[];
 for(const [key,group] of groups) {
  const signatures=new Set(group.map(row=>JSON.stringify([normalizeCategory(row.category),row.unit.trim().toLowerCase(),row.rate===null?null:Number(row.rate)])));
  if(signatures.size!==1 || conflicts.has(key)){conflicts.add(key);continue;}
  const row=group[0];
  const rate=row.rate===null?0:Number(row.rate);
  if(!Number.isFinite(rate) || rate<0){conflicts.add(key);continue;}
  const timestamp=row.updated_at && Number.isFinite(Date.parse(row.updated_at)) ? row.updated_at : undefined;
  rates.push({id:row.id.trim(),category:normalizeCategory(row.category),material:row.material.trim(),
   rate,unit:row.unit.trim().toLowerCase(),description:row.description || '',
   trend:row.trend==='up'||row.trend==='down'?row.trend:'stable',lastUpdated:timestamp});
 }
 return {rates,conflicts:[...conflicts]};
}
