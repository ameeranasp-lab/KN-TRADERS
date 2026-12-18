import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';

const mock = vi.hoisted(() => ({
  auth: { user: { id: 'existing-admin' } as { id: string } | null, isAdmin: true, loading: false, signOut: vi.fn() },
  workspaceAccess: vi.fn(),
  refresh: vi.fn(),
  from: vi.fn(),
  order: vi.fn(),
  channel: vi.fn(),
  removeChannel: vi.fn(),
  channelOn: vi.fn(),
  channelSubscribe: vi.fn(),
  toast: vi.fn(),
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => mock.auth }));
vi.mock('@/hooks/useWorkspaces', () => ({ useWorkspaces: mock.workspaceAccess }));
vi.mock('@/hooks/use-toast', () => ({ toast: mock.toast }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: mock.from, channel: mock.channel, removeChannel: mock.removeChannel } }));
vi.mock('@/components/admin/BookingsTable', () => ({ default: ({ bookings }: { bookings: { id: string; name: string }[] }) => <ul aria-label="Recorded pickups">{bookings.map(row => <li key={row.id}>{row.name}</li>)}</ul> }));
vi.mock('@/components/admin/BusinessEnquiries', () => ({ default: () => <p>Existing business enquiries</p> }));
vi.mock('@/components/admin/LegacyLiveRatesEditor', () => ({ default: () => <p>Existing price editor</p> }));
vi.mock('@/components/admin/LiveRatesEditor', () => ({ default: () => <p>Workspace price editor</p> }));
vi.mock('@/components/admin/RateManager', () => ({ default: () => <p>Existing pricing settings</p> }));
vi.mock('@/components/admin/FeatureManager', () => ({ default: () => <p>Existing website controls</p> }));
vi.mock('@/components/admin/FestivalManager', () => ({ default: () => <p>Existing festival controls</p> }));
vi.mock('@/components/admin/NotificationSettings', () => ({ default: () => <p>Workspace phone setup</p> }));
vi.mock('@/components/admin/ServiceRequestDashboard', () => ({ default: ({ workspace }: { workspace: { name: string } }) => <p>Requests for {workspace.name}</p> }));

import AdminDashboard from './AdminDashboard';

// Resolve route chunks before assertions about access and data; cold module loading is not an authorization timeout.
beforeAll(async () => {
  await Promise.all([import('./LegacyAdminDashboard'), import('./WorkspaceAdminDashboard')]);
});

const workspace = { id: 'workspace-a', slug: 'kn-traders', name: 'KN TRADERS', role: 'owner' };
const emptyAccess = () => ({ workspaces: [], activeWorkspace: null, activeWorkspaceId: null, loading: false, error: null, refresh: mock.refresh, selectWorkspace: vi.fn() });
function LocationProbe() { const location = useLocation(); return <output aria-label="Current location">{location.pathname}{location.search}</output>; }
function showAdmin() {
  return render(<MemoryRouter initialEntries={['/admin']}><LocationProbe /><Routes><Route path="/admin" element={<AdminDashboard />} /><Route path="/auth" element={<h1>Staff sign-in</h1>} /><Route path="/" element={<h1>Company website</h1>} /></Routes></MemoryRouter>);
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('VITE_WORKSPACE_ADMIN_ENABLED', undefined);
  mock.auth = { user: { id: 'existing-admin' }, isAdmin: true, loading: false, signOut: vi.fn().mockResolvedValue(undefined) };
  mock.workspaceAccess.mockReturnValue(emptyAccess());
  mock.refresh.mockResolvedValue(undefined);
  mock.order.mockResolvedValue({ data: [{ id: 'pickup-a', name: 'Synthetic recorded pickup', phone: '0000000000', address: 'Synthetic site', preferred_date: '2026-11-16', preferred_time: 'Flexible', scrap_items: [], total_estimate: 100, status: 'pending', created_at: '2026-11-16T08:00:00Z' }], error: null });
  mock.from.mockReturnValue({ select: vi.fn(() => ({ order: mock.order })) });
  mock.channel.mockReturnValue({ on: mock.channelOn });
  mock.channelOn.mockReturnValue({ subscribe: mock.channelSubscribe });
  mock.channelSubscribe.mockReturnValue({ id: 'synthetic-channel' });
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

describe('administrator rollout compatibility', () => {
  it('opens existing admin tools by default without querying workspace tables or enabling push setup', async () => {
    showAdmin();
    // Allow the first asynchronous data commit to settle under parallel CI load.
    expect(await screen.findByText('Synthetic recorded pickup', {}, { timeout: 3000 })).toBeVisible();
    expect(mock.from.mock.calls.map(([table]) => table)).toEqual(['bookings']);
    expect(mock.workspaceAccess).not.toHaveBeenCalled();
    expect(screen.queryByText('Workspace phone setup')).not.toBeInTheDocument();
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Rates' }), { button: 0, ctrlKey: false });
    expect(await screen.findByText('Existing price editor')).toBeVisible();
    expect(screen.queryByText('Workspace price editor')).not.toBeInTheDocument();
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Controls' }), { button: 0, ctrlKey: false });
    expect(await screen.findByText('Existing website controls')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Refresh pickups' }));
    await waitFor(() => expect(mock.order).toHaveBeenCalledTimes(2));
  });

  it.each(['false', 'TRUE', '1'])('keeps workspace queries off unless the flag is exactly true (%s)', async flag => {
    vi.stubEnv('VITE_WORKSPACE_ADMIN_ENABLED', flag);
    showAdmin();
    expect(await screen.findByRole('tab', { name: 'Bookings' })).toBeVisible();
    expect(mock.workspaceAccess).not.toHaveBeenCalled();
  });

  it('keeps a signed-in non-admin on a clear access-denied screen with sign out, without a redirect loop or data query', async () => {
    mock.auth.isAdmin = false;
    showAdmin();
    expect(await screen.findByRole('heading', { name: 'Administrator access required' })).toBeVisible();
    expect(screen.getByLabelText('Current location')).toHaveTextContent('/admin');
    expect(mock.from).not.toHaveBeenCalled();
    expect(mock.workspaceAccess).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(mock.auth.signOut).toHaveBeenCalledOnce();
  });

  it('does not request private data while authentication and role verification are loading', async () => {
    mock.auth.loading = true;
    showAdmin();
    expect(await screen.findByText('Loading...')).toBeVisible();
    expect(mock.from).not.toHaveBeenCalled();
    expect(mock.workspaceAccess).not.toHaveBeenCalled();
  });

  it('sends a signed-out visitor to the existing staff sign-in page', async () => {
    mock.auth.user = null;
    mock.auth.isAdmin = false;
    showAdmin();
    expect(await screen.findByRole('heading', { name: 'Staff sign-in' })).toBeVisible();
    expect(screen.getByLabelText('Current location')).toHaveTextContent('/auth?next=/admin');
    expect(mock.from).not.toHaveBeenCalled();
  });

  it('shows a retryable setup/connection failure in workspace mode without falsely denying membership or falling back', async () => {
    vi.stubEnv('VITE_WORKSPACE_ADMIN_ENABLED', 'true');
    mock.workspaceAccess.mockReturnValue({ ...emptyAccess(), error: 'Workspace access could not be verified. Refresh to try again.' });
    showAdmin();
    expect(await screen.findByRole('heading', { name: 'Workspace access unavailable' })).toBeVisible();
    expect(screen.getByText(/Your account is signed in/)).toBeVisible();
    expect(screen.queryByText(/You do not have access to a business workspace/)).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Bookings' })).not.toBeInTheDocument();
    expect(mock.from).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Retry workspace access' }));
    expect(mock.refresh).toHaveBeenCalledOnce();
  });

  it('reports a verified empty membership result separately from unavailable workspace infrastructure', async () => {
    vi.stubEnv('VITE_WORKSPACE_ADMIN_ENABLED', 'true');
    showAdmin();
    expect(await screen.findByText(/You do not have access to a business workspace/)).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Workspace access unavailable' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry workspace access' })).not.toBeInTheDocument();
  });

  it('preserves the new dashboard for verified workspace staff when explicitly enabled', async () => {
    vi.stubEnv('VITE_WORKSPACE_ADMIN_ENABLED', 'true');
    mock.auth.isAdmin = false;
    mock.workspaceAccess.mockReturnValue({ ...emptyAccess(), workspaces: [workspace], activeWorkspace: workspace, activeWorkspaceId: workspace.id });
    showAdmin();
    expect(await screen.findByText('Requests for KN TRADERS')).toBeVisible();
    expect(screen.getByText('Workspace phone setup')).toBeVisible();
    expect(screen.getByRole('tab', { name: 'All service requests' })).toBeVisible();
    expect(screen.queryByRole('tab', { name: 'Website controls' })).not.toBeInTheDocument();
    expect(mock.from).not.toHaveBeenCalled();
  });
});


it('opens website pickups only for the KN TRADERS workspace in the legacy panel', async () => {
  mock.workspaceAccess.mockReturnValue({ ...emptyAccess(), workspaces: [
    { ...workspace, id: 'other', slug: 'other', name: 'Other' }, workspace
  ] });
  showAdmin();
  fireEvent.mouseDown(await screen.findByRole('tab', { name: 'Pickups' }), { button: 0, ctrlKey: false });
  expect(await screen.findByText('Requests for KN TRADERS')).toBeVisible();
});
