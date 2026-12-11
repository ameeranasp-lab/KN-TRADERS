import { describe, expect, it } from 'vitest';
import { emptyPickupPreferences, pickupRequirement, pickupSlotAvailable, pickupTimeSlots } from './pickupPreferences';

describe('requested hourly pickup windows', () => {
  it('provides twelve one-hour windows within existing operating hours', () => {
    expect(pickupTimeSlots).toHaveLength(12);
    expect(pickupTimeSlots[0]).toBe('10:00–11:00');
    expect(pickupTimeSlots[11]).toBe('21:00–22:00');
  });
  it('rejects elapsed windows and impossible dates in Indian time', () => {
    const now = new Date('2026-12-11T05:00:00Z'); // 10:30 IST
    expect(pickupSlotAvailable('2026-12-11', '10:00–11:00', now)).toBe(false);
    expect(pickupSlotAvailable('2026-12-11', '11:00–12:00', now)).toBe(true);
    expect(pickupSlotAvailable('2026-12-12', '10:00–11:00', now)).toBe(true);
    expect(pickupSlotAvailable('2026-02-30', '10:00–11:00', new Date('2026-01-01'))).toBe(false);
    expect(pickupSlotAvailable('2026-12-12', '04:00–05:00', now)).toBe(false);
  });
  it('records all selected options in the existing server-validated requirement', () => {
    const result = pickupRequirement({ ...emptyPickupPreferences, timeSlot: '10:00–11:00', condition: 'mixed', access: 'upper', loading: 'help', contactMethod: 'whatsapp' }, 'Use the side gate.', 'en');
    expect(result).toContain('10:00–11:00 IST');
    expect(result).toContain('Mixed scrap');
    expect(result).toContain('Upper floor / stairs');
    expect(result).toContain('Need loading help');
    expect(result).toContain('WhatsApp');
    expect(result).toContain('Use the side gate.');
  });
});
