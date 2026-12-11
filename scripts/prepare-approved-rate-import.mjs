/** Explicit, one-off preparation. This command never writes to the production database. */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { parseBenchmarkCatalogue } from '../src/lib/benchmarkCatalogue.ts';

const fileArgument = process.argv.find(value => value.startsWith('--input='));
const cityId = 478; // MetalMandi's publicly selected default market, New Delhi.
const sourceUrl = `https://www.metalmandi.in/api/crm-proxy?path=/pricing?cityId=${cityId}`;
let source;
if (fileArgument) source = JSON.parse(await readFile(fileArgument.slice(8), 'utf8'));
else {
  const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(20000), redirect: 'error' });
  if (!response.ok) throw new Error('The benchmark source could not be read.');
  const text = await response.text();
  if (text.length > 1_000_000) throw new Error('The benchmark response is too large.');
  source = JSON.parse(text);
}
const observedAt = new Date().toISOString();
const validUntil = new Date(Date.parse(observedAt) + 24 * 60 * 60 * 1000).toISOString();
const sourceDate = source.data?.latestUpdatedMaterialPricing?.[0]?.latest_created_time;
const sourceUpdatedAt = typeof sourceDate === 'string' ? new Date(sourceDate.replace(' ', 'T') + '+05:30').toISOString() : null;
if (!sourceUpdatedAt || Date.parse(sourceUpdatedAt) > Date.now() || Date.now() - Date.parse(sourceUpdatedAt) > 24 * 60 * 60 * 1000) throw new Error('The source update is missing, future-dated or more than 24 hours old.');
const premiumPercent = 2;
const rows = parseBenchmarkCatalogue(source, premiumPercent).map((row, index) => {
  const identity = JSON.stringify([row.material.toLowerCase(), row.grade.toLowerCase(), row.unit]);
  const bytes = createHash('sha1').update('KN-TRADERS-approved-material:' + identity).digest();
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.subarray(0, 16).toString('hex');
  const id = `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20,32)}`;
  return { ...row, id, description: `${row.material} · ${row.grade}. Grade, condition, location and collection arrangements require confirmation.`, updated_at: observedAt, valid_until: validUntil, is_active: true, sort_order: index + 1000 };
});
const snapshot = {
  version: 1, sourceName: 'MetalMandi', sourceUrl: 'https://www.metalmandi.in/scrap-rate',
  sourceCity: 'New Delhi', sourceUpdatedAt, observedAt, validUntil,
  premiumPercent, rangeBasis: 'upper-bound',
  approval: 'Owner instructed a 2% premium and all listed categories on 11 December 2026.',
  rows,
};
await mkdir('config', { recursive: true });
await writeFile('config/approved-material-rates.json', JSON.stringify(snapshot, null, 2) + '\n');
console.log(`Prepared ${rows.length} grade/unit records across ${new Set(rows.map(row => row.material)).size} material families. No production prices were changed.`);
