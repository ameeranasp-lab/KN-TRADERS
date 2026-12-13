import type { ScrapRate } from '../data/scrapRates';
export const shortlistKey='kn-material-shortlist:v1';
export const shortlistLimit=6;
const lifetime=30*86400000;
export function materialKey(rate:Pick<ScrapRate,'material'|'grade'|'unit'>){return JSON.stringify([rate.material.trim().toLowerCase(),(rate.grade||'').trim().toLowerCase(),rate.unit.trim().toLowerCase()]);}
export function validMaterialKeys(value:unknown):string[]{
 if(!Array.isArray(value)||value.length>shortlistLimit)return [];
 return [...new Set(value.filter((item):item is string=>{if(typeof item!=='string'||item.length>500)return false;try{const parts=JSON.parse(item);return Array.isArray(parts)&&parts.length===3&&parts.every(part=>typeof part==='string'&&part.length<=160)&&!!parts[0]&&!!parts[2];}catch{return false;}}))];
}
export function loadMaterialShortlist(raw:string|null,now=Date.now()){
 try{if(!raw||raw.length>5000)return [];const saved=JSON.parse(raw);return saved.version===1&&Number.isFinite(saved.savedAt)&&saved.savedAt<=now&&now-saved.savedAt<lifetime?validMaterialKeys(saved.keys):[];}catch{return [];}
}
export function sharedMaterialKeys(search:string){const value=new URLSearchParams(search).get('compare');if(!value||value.length>4000)return null;try{const keys=validMaterialKeys(JSON.parse(value));return keys.length?keys:null;}catch{return null;}}
export function comparisonLink(origin:string,keys:string[],language:string){const url=new URL('/rates',origin);url.searchParams.set('compare',JSON.stringify(validMaterialKeys(keys)));url.searchParams.set('language',['en','hi','ml'].includes(language)?language:'en');return url.href;}
