import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { indiaDateKey } from '@/lib/businessDetails';
import { requestCopy } from '@/lib/requestCopy';
import { pickupChoiceValues, pickupCopy, pickupSlotAvailable, pickupTimeSlots, type PickupPreferences } from '@/lib/pickupPreferences';
import type { RequestLanguage } from '@/lib/serviceRequests';

interface Props {
  id: string;
  language: RequestLanguage;
  details: Record<string, string>;
  preferences: PickupPreferences;
  onDetails: (key: string, value: string) => void;
  onPreference: (key: keyof PickupPreferences, value: string) => void;
  errors: Record<string, unknown>;
}

export default function PickupDetails({ id, language, details, preferences, onDetails, onPreference, errors }: Props) {
  const copy = pickupCopy[language];
  const common = requestCopy[language];
  const aria = (key: string) => ({ 'aria-invalid': Boolean(errors[key]), 'aria-describedby': errors[key] ? `${id}-${key}-error` : undefined });
  const error = (key: string) => errors[key] && <p id={`${id}-${key}-error`} className="text-sm text-destructive">{common.invalid}</p>;
  return <>
    <fieldset className="grid sm:grid-cols-2 gap-5 min-w-0">
      <legend className="text-lg font-semibold mb-4">{copy.materialSection}</legend>
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${id}-material`}>{common.material} *</Label>
        <select aria-label={copy.materialHint} className="w-full border rounded-md bg-background p-3" value="" onChange={event => { if (event.target.value) onDetails('material', [details.material, event.target.value].filter(Boolean).join('\n').slice(0, 1000)); }}><option value="">{common.choose}</option>{['Copper', 'Aluminium', 'Brass', 'Iron', 'Steel', 'MS Scrap', 'Machinery Scrap', 'Industrial Cables', 'Motors', 'Radiators', 'Newspaper', 'Cardboard', 'Plastic', 'Mixed scrap'].map(material => <option key={material} value={material}>{material}</option>)}</select>
        <Textarea id={`${id}-material`} value={details.material || ''} required minLength={2} maxLength={1000} rows={3} onChange={event => onDetails('material', event.target.value)} {...aria('material')} />
        <p className="text-xs text-muted-foreground">{copy.materialHint}</p>{error('material')}
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${id}-quantity`}>{common.quantity} *</Label>
        <Input id={`${id}-quantity`} list={`${id}-quantities`} value={details.quantity || ''} maxLength={120} required onChange={event => onDetails('quantity', event.target.value)} {...aria('quantity')} />
        <datalist id={`${id}-quantities`}>{['Under 50 kg', '50–100 kg', '100–500 kg', '500–1,000 kg', '1–5 tonnes', 'Over 5 tonnes', copy.unsure].map(quantity => <option key={quantity} value={quantity} />)}</datalist>
        <p className="text-xs text-muted-foreground">{copy.quantityHint}</p>{error('quantity')}
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${id}-condition`}>{copy.condition} *</Label>
        <select id={`${id}-condition`} className="w-full border rounded-md bg-background p-3" value={preferences.condition} required onChange={event => onPreference('condition', event.target.value)} {...aria('condition')}><option value="">{common.choose}</option>{pickupChoiceValues.condition.map((value, index) => <option key={value} value={value}>{copy.choices.condition[index]}</option>)}</select>{error('condition')}
      </div>
    </fieldset>
    <fieldset className="grid sm:grid-cols-2 gap-5 min-w-0">
      <legend className="text-lg font-semibold mb-4">{copy.locationSection}</legend>
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${id}-location`}>{common.location} *</Label>
        <Textarea id={`${id}-location`} autoComplete="street-address" value={details.location || ''} minLength={2} maxLength={300} required rows={3} onChange={event => onDetails('location', event.target.value)} {...aria('location')} />{error('location')}
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${id}-pincode`}>{copy.pincode} *</Label>
        <Input id={`${id}-pincode`} inputMode="numeric" autoComplete="postal-code" pattern="[1-9][0-9]{5}" maxLength={6} required value={preferences.pincode} onChange={event => onPreference('pincode', event.target.value)} {...aria('pincode')} />{error('pincode')}
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${id}-date`}>{copy.date} *</Label>
        <Input id={`${id}-date`} type="date" min={indiaDateKey()} required value={details.date || ''} onChange={event => { onDetails('date', event.target.value); onPreference('timeSlot', ''); }} {...aria('date')} />{error('date')}
      </div>
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${id}-timeSlot`}>{copy.timeSlot} *</Label>
        <select id={`${id}-timeSlot`} className="w-full border rounded-md bg-background p-3" value={preferences.timeSlot} required onChange={event => onPreference('timeSlot', event.target.value)} {...aria('timeSlot')}><option value="">{common.choose}</option>{pickupTimeSlots.map(slot => <option key={slot} value={slot} disabled={!pickupSlotAvailable(details.date || '', slot)}>{slot} IST</option>)}</select>
        <p className="text-xs text-muted-foreground">{copy.timeHint}</p>{error('timeSlot')}
      </div>
      {(['access', 'loading', 'contactMethod'] as const).map(key => <div className="space-y-2" key={key}>
        <Label htmlFor={`${id}-${key}`}>{copy[key]} *</Label>
        <select id={`${id}-${key}`} className="w-full border rounded-md bg-background p-3" value={preferences[key]} required onChange={event => onPreference(key, event.target.value)} {...aria(key)}><option value="">{common.choose}</option>{pickupChoiceValues[key].map((value, index) => <option key={value} value={value}>{copy.choices[key][index]}</option>)}</select>{error(key)}
      </div>)}
      <div className="space-y-2"><Label htmlFor={`${id}-company`}>{copy.company}</Label><Input id={`${id}-company`} autoComplete="organization" maxLength={160} value={details.company || ''} onChange={event => onDetails('company', event.target.value)} {...aria('company')} />{error('company')}</div>
      <div className="space-y-2 sm:col-span-2"><Label htmlFor={`${id}-requirement`}>{copy.notes}</Label><Textarea id={`${id}-requirement`} rows={3} maxLength={2500} value={details.requirement || ''} onChange={event => onDetails('requirement', event.target.value)} {...aria('requirement')} />{error('requirement')}</div>
    </fieldset>
  </>;
}

export function PickupSummary({ rows, title }: { rows: { label: string; value: string }[]; title: string }) {
  return <section className="pickup-summary" aria-label={title}><h3 className="font-semibold mb-3">{title}</h3><dl className="grid gap-4 sm:grid-cols-2">{rows.filter(row => row.value).map(row => <div key={row.label} className="min-w-0"><dt className="text-xs text-muted-foreground">{row.label}</dt><dd className="mt-1 text-sm whitespace-pre-wrap break-words">{row.value}</dd></div>)}</dl></section>;
}
