import { useState } from 'react';
import { ChevronDown, Globe2 } from 'lucide-react';
import { businessDetails, indiaDateKey } from '@/lib/businessDetails';

const cities = [
  ['Asia/Kolkata', 'Pattambi'],
  ['Asia/Dubai', 'Dubai'],
  ['Europe/London', 'London'],
  ['America/New_York', 'New York'],
  ['Asia/Singapore', 'Singapore'],
  ['Australia/Sydney', 'Sydney'],
] as const;

export default function OfficeHours() {
  const [date, setDate] = useState(() => indiaDateKey());
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const [zone, setZone] = useState(localZone);
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date);
  const formatter = new Intl.DateTimeFormat(undefined, {
    timeZone: zone, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  });
  const times = validDate ? businessDetails.hours.indiaWindow.map(time =>
    formatter.format(new Date(`${date}T${time}:00+05:30`))
  ) : [];

  return <details className="office-hours">
    <summary><Globe2 size={18} aria-hidden />Check calling hours in your time zone<ChevronDown size={16} aria-hidden /></summary>
    <div className="office-hours-body">
      <p>Pattambi office hours · {businessDetails.hours.time} daily</p>
      <div className="office-hours-fields">
        <label>Date in India<input type="date" value={date} onChange={event => setDate(event.target.value)} /></label>
        <label>Show times for<select value={zone} onChange={event => setZone(event.target.value)}>
          <option value={localZone}>My time zone ({localZone.replace(/_/g, ' ')})</option>
          {cities.filter(([value]) => value !== localZone).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
      </div>
      <output aria-live="polite">{times.length ? `${times[0]} – ${times[1]}` : 'Choose a date to see the calling window.'}</output>
    </div>
  </details>;
}
