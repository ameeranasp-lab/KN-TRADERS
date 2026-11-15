import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TransportEstimate from './TransportEstimate';
import AddressForm from './AddressForm';
const mock = vi.hoisted(() => ({ getSession: vi.fn(), invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { getSession: mock.getSession }, functions: { invoke: mock.invoke } } }));
const address = { address:'Example Road 12',city:'Delhi',state:'Delhi',pincode:'110001' };
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.resetAllMocks(); });
describe('optional route estimates', () => {
  it('shows the button without a frontend flag and makes no automatic request', () => {
    vi.stubEnv('VITE_TRANSPORT_QUOTES_ENABLED', undefined);
    render(<TransportEstimate {...address} />);
    expect(screen.getByRole('button', {name:'Calculate distance'})).toBeVisible();
    expect(screen.getByText(/distance calculation requires sign-in/)).toBeVisible();
    expect(mock.getSession).not.toHaveBeenCalled(); expect(mock.invoke).not.toHaveBeenCalled();
  });
  it('discloses sign-in before the customer enters the pickup address',()=>{
    render(<AddressForm {...address} onChange={()=>{}} />);
    const notice=screen.getByText(/distance calculation requires sign-in/);
    const input=screen.getByLabelText('Pickup Address *');
    expect(notice.compareDocumentPosition(input)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(mock.getSession).not.toHaveBeenCalled();expect(mock.invoke).not.toHaveBeenCalled();
  });
  it('does not call the paid endpoint for an anonymous visitor', async () => {
    vi.stubEnv('VITE_TRANSPORT_QUOTES_ENABLED', 'true');
    mock.getSession.mockResolvedValue({data:{session:null}});
    render(<TransportEstimate {...address} />);
    fireEvent.click(screen.getByRole('button'));
    expect(await screen.findByRole('status')).toHaveTextContent('Sign in');
    expect(mock.invoke).not.toHaveBeenCalled();
  });
  it('clears stale estimates when the address changes and recovers from errors', async () => {
    vi.stubEnv('VITE_TRANSPORT_QUOTES_ENABLED', 'true');
    mock.getSession.mockResolvedValue({data:{session:{}}});
    mock.invoke.mockResolvedValue({data:{status:'estimate',fee:200,distanceKm:12,message:'Team confirmation required.'}});
    const { rerender } = render(<TransportEstimate {...address} />);
    fireEvent.click(screen.getByRole('button'));
    expect(await screen.findByRole('status')).toHaveTextContent('12 km (one way)');
    expect(screen.getByRole('status')).not.toHaveTextContent(/₹|200|Estimated transport/);
    rerender(<TransportEstimate {...address} city="Mumbai" />);
    expect(screen.queryByRole('status')).toBeNull();
    mock.invoke.mockRejectedValue(new Error('offline'));
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Our team will confirm it'));
    expect(screen.getByRole('button')).not.toBeDisabled();
  });
});
