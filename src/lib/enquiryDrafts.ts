import { z } from 'zod';
import { supabase } from '../integrations/supabase/client';
import type { RequestLanguage, RequestService } from './serviceRequests';
const strings=z.array(z.string().max(400)).max(5);
export const inventoryRowSchema=z.object({material:z.string().min(1).max(120),grade:z.string().max(120),quantity:z.string().max(30),unit:z.enum(['kg','tonne','piece','']),notes:z.string().max(300),evidence:z.string().max(500)});
export interface InventoryDraftRow {material:string;grade:string;quantity:string;unit:'kg'|'tonne'|'piece'|'';notes:string;evidence:string}
const resultSchema=z.discriminatedUnion('mode',[
 z.object({mode:z.literal('enquiry'),summary:z.string().max(1000),details:z.record(z.string().max(4000)),questions:strings}),
 z.object({mode:z.literal('inventory'),summary:z.string().max(1000),items:z.array(inventoryRowSchema).max(60),questions:strings}),
 z.object({mode:z.literal('staff_summary'),summary:z.string().max(2000),missing:strings,nextSteps:strings,replyDraft:z.string().max(2500)}),
]);
export type AiDraftResult = {mode:'enquiry';summary:string;details:Record<string,string>;questions:string[]} | {mode:'inventory';summary:string;items:InventoryDraftRow[];questions:string[]} | {mode:'staff_summary';summary:string;missing:string[];nextSteps:string[];replyDraft:string};
type Input={mode:'enquiry'|'inventory';service:RequestService;language:RequestLanguage;text:string}|{mode:'staff_summary';workspaceId:string;requestId:string};
export async function requestAiDraft(input:Input):Promise<AiDraftResult>{
 const {data,error}=await supabase.functions.invoke('draft-service-enquiry',{body:input});
 if(error||data?.error)throw new Error(typeof data?.error==='string'?data.error:'AI drafting is unavailable. Your input is unchanged; you can continue manually.');
 const result=resultSchema.safeParse(data);if(!result.success||result.data.mode!==input.mode)throw new Error('The AI returned an unusable draft. Please review the original source.');return result.data as AiDraftResult;
}
export function fillEmptyDetails(current:Record<string,string>,draft:Record<string,string>){return {...current,...Object.fromEntries(Object.entries(draft).filter(([key,value])=>!current[key]?.trim()&&value.trim()))};}
export function inventoryDetails(items:InventoryDraftRow[],service:RequestService):Record<string,string>{
 if(!items.length||items.length>60)throw new Error('Add between 1 and 60 inventory items.');
 const lines=items.map(item=>{
  if(!['kg','tonne','piece',''].includes(item.unit))throw new Error('Choose a supported quantity unit.');
  if(!item.material.trim())throw new Error('Each item needs a material name.');
  if(item.quantity&&(!/^\d{1,9}(?:\.\d{1,3})?$/.test(item.quantity)||!Number.isFinite(Number(item.quantity))||Number(item.quantity)<=0))throw new Error('Check each quantity. Use positive numbers only.');
  if(item.quantity&&!item.unit)throw new Error('Choose the unit for each quantity.');
  return [item.material.trim(),item.grade.trim(),item.quantity?`${item.quantity} ${item.unit}`:'Quantity to confirm',item.notes.trim()].filter(Boolean).join(' · ');
 }).join('\n');
 const key=service==='BULK'?'inventory':'material',limit=key==='inventory'?3000:1000;
 if(lines.length>limit)throw new Error(`This inventory exceeds the ${limit}-character field. Split it into smaller enquiries; no items have been applied.`);
 return {[key]:lines,requirement:'Please assess the listed materials. Grades, quantities and collection arrangements require confirmation.'};
}
