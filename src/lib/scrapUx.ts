import type { ScrapRate } from '@/data/scrapRates';
import { canEstimateRate } from './rateFreshness';

export const MAX_QUANTITY = 1_000_000;
export const DAY = 86_400_000;
export const HISTORY_CAP = 10_000;
export const HISTORY_PAGE = 500;
export const isPiece = (unit: string) => /^(piece|pieces|pc|pcs)$/i.test(unit.trim());
export const seriesKey = (material: string, unit: string, grade='',rateId='') => JSON.stringify([material.trim(), grade.trim(),unit.trim().toLowerCase(),rateId]);
export function normalizeCategory(value: string) {
  const key = value.trim().replace(/\s+/g, ' ').toLowerCase();
  const aliases: Record<string, string> = { all: 'All', metal: 'Metal', metals: 'Metal', industrial: 'Industrial', 'industrial scrap': 'Industrial', paper: 'Paper', papers: 'Paper', plastic: 'Plastic', plastics: 'Plastic', electronics: 'Electronics', electronic: 'Electronics', 'e-waste': 'Electronics', 'electronic waste': 'Electronics' };
  return aliases[key] ?? key.replace(/\b\w/g, c => c.toUpperCase());
}
export function categoriesFor(rates: Pick<ScrapRate, 'category'>[]) {
  const values = new Set(rates.map(r => normalizeCategory(r.category)).filter(Boolean));
  const order = ['All', 'Metal', 'Industrial', 'Paper', 'Plastic', 'Electronics'];
  return [...order.filter(c => c === 'All' || values.has(c)), ...[...values].filter(c => !order.includes(c))];
}
export function parseQuantity(raw: string, unit: string): number | null {
  if (!raw.trim()) return 0;
  const text = raw.trim();
  if (!/^\d+(?:\.\d+)?$/.test(text)) return null;
  const value = Number(text);
  if (!Number.isFinite(value) || value < 0 || value > MAX_QUANTITY) return null;
  if (isPiece(unit) && !/^\d+$/.test(text)) return null;
  if (unit.trim().toLowerCase() === 'kg' && (text.split('.')[1]?.length ?? 0) > 3) return null;
  return value;
}
export const canEstimate = (rate: number) => Number.isFinite(rate) && rate > 0;
export function lineEstimate(rate: number, quantity: number) {
  const value = rate * quantity;
  return canEstimate(rate) && quantity > 0 && Number.isFinite(value) ? Math.round((value + Number.EPSILON) * 100) / 100 : 0;
}
export function selectionTotal(rates: ScrapRate[], quantities: Record<string, string>) {
  return rates.reduce((sum, r) => {
    const q = parseQuantity(quantities[r.id] ?? '', r.unit);
    return sum + (q !== null && canEstimateRate(r) ? Math.round(lineEstimate(r.rate, q) * 100) : 0);
  }, 0) / 100;
}
/** Format validation only. Postal existence requires lookupPostalPin; never infer coverage. */
export const validPin = (value: string) => /^[1-9]\d{5}$/.test(value);
export function photoError(file: Pick<File, 'type' | 'size'>): 'photoType' | 'photoSize' | null {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'photoType';
  if (file.size > 5 * 1024 * 1024) return 'photoSize';
  return null;
}
export const whatsappUrl = (text: string) => `https://wa.me/919497871067?text=${encodeURIComponent(text)}`;
export interface HistoryPoint { recorded_at: string; rate: number }
export interface HistorySeries { material: string; unit: string; grade?:string;rateId?:string;data: HistoryPoint[] }
type HistoryRateIdentity=Pick<ScrapRate,'material'|'unit'|'grade'> & {id?:string};
/** Legacy observations have no grade/ID: only a unique, still-ungraded catalog item may use them. */
export function historyMatchesRate(series:HistorySeries,current:HistoryRateIdentity,canonical:boolean,catalogue:HistoryRateIdentity[]) {
  if(canonical)return !!series.rateId && !!current.id && seriesKey(series.material,series.unit,series.grade,series.rateId)===seriesKey(current.material,current.unit,current.grade,current.id);
  if(series.rateId || series.grade?.trim() || current.grade?.trim())return false;
  const same=(material:string,unit:string)=>material.trim()===current.material.trim() && unit.trim().toLowerCase()===current.unit.trim().toLowerCase();
  return same(series.material,series.unit) && catalogue.filter(rate=>same(rate.material,rate.unit)).length===1;
}
export function groupHistory(records: { item_name: string; unit: string; grade?:string;rate_id?:string;rate: unknown; recorded_at: string }[], now = Date.now(), days = 30): HistorySeries[] {
  const grouped = new Map<string, HistorySeries>();
  const conflicts = new Map<string,Set<string>>();
  for (const r of records) {
    const time = Date.parse(r.recorded_at), rate = Number(r.rate);
    if (!r.item_name?.trim() || !r.unit?.trim() || !Number.isFinite(time) || time > now || time < now - days * DAY || r.rate === null || r.rate === '' || !canEstimate(rate)) continue;
    const key = seriesKey(r.item_name, r.unit,r.grade,r.rate_id);
    const series = grouped.get(key) ?? { material: r.item_name.trim(), unit: r.unit.trim().toLowerCase(),grade:r.grade || '',rateId:r.rate_id || '', data: [] };
    const existing=series.data.find(p=>p.recorded_at===r.recorded_at);
    if(existing && existing.rate!==rate){
      const blocked=conflicts.get(key) || new Set<string>();blocked.add(r.recorded_at);conflicts.set(key,blocked);
      series.data=series.data.filter(p=>p.recorded_at!==r.recorded_at);
    }else if(!existing && !conflicts.get(key)?.has(r.recorded_at))series.data.push({recorded_at:r.recorded_at,rate});
    grouped.set(key, series);
  }
  return [...grouped.values()].map(s => ({ ...s, data: s.data.sort((a, b) => Date.parse(a.recorded_at) - Date.parse(b.recorded_at)) }));
}
export function weekTrend(series: HistorySeries | undefined, current: Pick<ScrapRate, 'rate' | 'lastUpdated' | 'material' | 'unit' | 'validUntil' | 'grade'> & {id?:string}, now = Date.now()) {
  const updated = Date.parse(current.lastUpdated ?? '');
  if (!series || seriesKey(series.material, series.unit,series.grade,series.rateId) !== seriesKey(current.material, current.unit,current.grade,current.id) || !canEstimateRate(current,now) || !Number.isFinite(updated) || updated > now || now - updated > DAY) return null;
  const start = now - 7 * DAY;
  const points = series.data.filter(p => Date.parse(p.recorded_at) >= start - DAY && Date.parse(p.recorded_at) <= now && canEstimate(p.rate));
  if (points.length < 2) return null;
  const first = points[0], last = points[points.length - 1];
  if (Math.abs(Date.parse(first.recorded_at) - start) > DAY || now - Date.parse(last.recorded_at) > DAY || Date.parse(last.recorded_at) - Date.parse(first.recorded_at) < 6 * DAY) return null;
  const delta = last.rate - first.rate;
  return { delta, percentage: delta / first.rate * 100 };
}
