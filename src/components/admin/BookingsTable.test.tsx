import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mock = vi.hoisted(() => ({ modal: vi.fn() }));
vi.mock('./BookingDetailsModal', () => ({
  default: (props: { booking: { id: string; name: string } | null; open: boolean; onClose: () => void; onUpdate: () => void }) => {
    mock.modal(props);
    return props.open && props.booking ? <div role="dialog" aria-label="Booking details" data-booking-id={props.booking.id}>
      <p>{props.booking.name}</p>
      <button onClick={props.onClose}>Close booking details</button>
    </div> : null;
  },
}));

import BookingsTable from './BookingsTable';

type Booking = ComponentProps<typeof BookingsTable>['bookings'][number] & { photo_urls?: string[] };
const booking: Booking = {
  id: 'pickup-private-id', created_at: '2026-11-15T10:00:00Z', name: 'Anita', email: 'anita@example.com',
  phone: '9497871067', address: 'Private pickup address', pincode: '679303', city: 'Pattambi', state: 'Kerala',
  preferred_date: '2026-11-18', preferred_time: 'Morning', scrap_items: [{ name: 'Copper', quantity: 10 }],
  notes: 'Call before collection', distance: 5, pickup_fee: 50, total_estimate: 500, status: 'pending',
  photo_urls: ['private/path/photo.jpg'],
};
const statuses = ['pending', 'confirmed', 'completed', 'cancelled'];
const bookings = statuses.map((status, index): Booking => ({
  ...booking, id: `booking-${status}`, name: `Customer ${status}`, status,
  created_at: `2026-11-${String(10 + index).padStart(2, '0')}T10:00:00Z`,
}));
const scrollIntoView = HTMLElement.prototype.scrollIntoView;

beforeEach(() => {
  vi.clearAllMocks();
  // Radix scrolls the focused option; JSDOM does not implement layout scrolling.
  HTMLElement.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  if (scrollIntoView) HTMLElement.prototype.scrollIntoView = scrollIntoView;
  else Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
});

const openStatusFilter = () => {
  fireEvent.keyDown(screen.getByRole('combobox', { name: 'Filter bookings by status' }), { key: 'ArrowDown' });
};

describe('booking record management', () => {
  it.each(['mobile', 'desktop'])('opens the existing private record from %s Manage without navigation', async layout => {
    const onUpdate = vi.fn();
    const pushState = vi.spyOn(window.history, 'pushState');
    const initialUrl = window.location.href;
    // No router wrapper: the table must manage the existing modal without route navigation.
    render(<BookingsTable bookings={[booking]} onUpdate={onUpdate} />);
    const scope = layout === 'mobile' ? screen.getByRole('article') : screen.getAllByRole('row')[1];
    const manage = within(scope).getByRole('button', { name: "Manage Anita's booking" });
    if (layout === 'desktop') expect(manage).toHaveTextContent('Manage');
    fireEvent.click(manage);
    expect(await screen.findByRole('dialog', { name: 'Booking details' })).toHaveAttribute('data-booking-id', booking.id);
    expect(mock.modal.mock.lastCall[0]).toMatchObject({ booking, open: true, onUpdate });
    expect(mock.modal.mock.lastCall[0].booking).toBe(booking);
    expect(mock.modal.mock.lastCall[0].booking.photo_urls).toEqual(['private/path/photo.jpg']);
    expect(pushState).not.toHaveBeenCalled();
    expect(window.location.href).toBe(initialUrl);
    expect(onUpdate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Close booking details' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mock.modal.mock.lastCall[0]).toMatchObject({ booking: null, open: false });
  });

  it('retains manual call and WhatsApp links for the existing contact', () => {
    const onUpdate = vi.fn();
    render(<BookingsTable bookings={[booking]} onUpdate={onUpdate} />);
    expect(screen.getByRole('link', { name: 'Call Anita' })).toHaveAttribute('href', 'tel:9497871067');
    const whatsapp = screen.getByRole('link', { name: 'Message Anita on WhatsApp' });
    const url = new URL(whatsapp.getAttribute('href')!);
    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/919497871067');
    expect(url.searchParams.get('text')).toBe('Hi Anita, this is KN TRADERS regarding your scrap pickup request.');
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it('offers only the actual four booking statuses plus All Status', async () => {
    render(<BookingsTable bookings={bookings} onUpdate={vi.fn()} />);
    openStatusFilter();
    await screen.findByRole('option', { name: 'Pending' });
    expect(screen.getAllByRole('option').map(option => option.textContent)).toEqual(['All Status', 'Pending', 'Confirmed', 'Completed', 'Cancelled']);
    expect(screen.queryByRole('option', { name: 'Accepted' })).not.toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Declined' })).not.toBeInTheDocument();
  });

  it.each(statuses)('filters both layouts using the persisted %s status', async status => {
    render(<BookingsTable bookings={bookings} onUpdate={vi.fn()} />);
    openStatusFilter();
    const title = status.charAt(0).toUpperCase() + status.slice(1);
    fireEvent.click(await screen.findByRole('option', { name: title }));
    await waitFor(() => expect(screen.getAllByRole('button', { name: `Manage Customer ${status}'s booking` })).toHaveLength(2));
    for (const otherStatus of statuses.filter(value => value !== status)) {
      expect(screen.queryByRole('button', { name: `Manage Customer ${otherStatus}'s booking` })).not.toBeInTheDocument();
    }
    expect(screen.getAllByText(status, { exact: true })).toHaveLength(2);
    openStatusFilter();
    fireEvent.click(await screen.findByRole('option', { name: 'All Status' }));
    await waitFor(() => expect(screen.getAllByRole('button', { name: /^Manage Customer/ })).toHaveLength(8));
  });
});
