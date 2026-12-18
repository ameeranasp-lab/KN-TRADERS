import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  results: {} as Record<string, unknown>,
  queries: [] as { table: string; operations: [string, unknown[]][] }[],
  rpc: vi.fn(),
  sign: vi.fn(),
  buckets: [] as string[],
}));
vi.mock('@/hooks/useWorkspaces', () => ({ workspaceStorageOrigin: 'https://workspace.supabase.co', workspaceClient: {
  rpc: mocks.rpc,
  storage: { from: (bucket: string) => { mocks.buckets.push(bucket); return { createSignedUrl: mocks.sign }; } },
  from: (table: string) => {
    const query = { table, operations: [] as [string, unknown[]][] };
    mocks.queries.push(query);
    const chain: Record<string, unknown> = {};
    for (const operation of ['select', 'eq', 'is', 'in', 'or', 'order', 'range', 'limit']) chain[operation] = (...args: unknown[]) => { query.operations.push([operation, args]); return chain; };
    chain.then = (resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) => Promise.resolve(mocks.results[table] ?? { data: [], error: null }).then(resolve, reject);
    return chain;
  },
} }));
import ServiceRequestDashboard, { followUpInput, followUpIso } from './ServiceRequestDashboard';

const workspace = { id: 'workspace-a', slug: 'kn-traders', name: 'KN Traders', role: 'staff' as const };
const request = { id: 'request-a', workspace_id: workspace.id, reference: 'KN-EXAMPLE', service: 'LOGISTICS', status: 'received', name: 'Example customer', phone: '+919876543210', email: '', details: { route: 'Pattambi to Kochi' }, assigned_to: null, follow_up_at: null, created_at: '2026-11-14T10:00:00Z', updated_at: '2026-11-14T10:00:00Z' };
beforeEach(() => {
  mocks.queries = [];
  mocks.rpc.mockReset().mockResolvedValue({ data: null, error: null });
  mocks.sign.mockReset(); mocks.buckets = [];
  mocks.results = {
    service_requests: { data: [request], error: null, count: 1 },
    workspace_memberships: { data: [{ workspace_id: workspace.id, user_id: 'staff-a', role: 'staff' }], error: null },
    alert_jobs: { data: [], error: null }, request_history: { data: [], error: null }, request_quotes: { data: [], error: null },
  };
});
afterEach(() => { cleanup(); vi.useRealTimers(); });
async function openEditor() {
  await screen.findByText('KN-EXAMPLE');
  const summary = screen.getByText('Review request, assignment and quotations');
  const details = summary.closest('details')!;
  details.open = true;
  fireEvent(details, new Event('toggle', { bubbles: true }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Save request update' })).toBeEnabled());
}

describe('unified staff request dashboard', () => {
  it('creates private attachment links only on request and removes them after expiry', async () => {
    const path = `${workspace.id}/${request.id}/photo-a.jpg`;
    mocks.results.request_attachments = { data: [{ id: 'photo-a', workspace_id: workspace.id, request_id: request.id, file_name: 'material.jpg', kind: 'photo', object_path: path, status: 'uploaded', created_at: request.created_at }], error: null };
    const signedUrl = `https://workspace.supabase.co/storage/v1/object/sign/request-files/${path}?token=temporary-test-signature`;
    mocks.sign.mockResolvedValue({ data: { signedUrl }, error: null });
    render(<ServiceRequestDashboard workspace={workspace} />);
    await openEditor();
    await screen.findByText('material.jpg');
    expect(mocks.sign).not.toHaveBeenCalled();
    expect(screen.queryByRole('link', { name: /Open private file/ })).not.toBeInTheDocument();
    vi.useFakeTimers();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Prepare secure file link/ })); });
    expect(mocks.buckets).toEqual(['request-files']);
    expect(mocks.sign).toHaveBeenCalledWith(path, 60);
    const link = screen.getByRole('link', { name: /Open private file/ });
    expect(link).toHaveAttribute('href', signedUrl);
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await act(async () => { vi.advanceTimersByTime(60_001); });
    expect(screen.queryByRole('link', { name: /Open private file/ })).not.toBeInTheDocument();
    const query = mocks.queries.find(item => item.table === 'request_attachments')!;
    expect(query.operations).toContainEqual(['eq', ['workspace_id', workspace.id]]);
    expect(query.operations).toContainEqual(['eq', ['request_id', request.id]]);
  });

  it('rejects an unexpected signed-link origin instead of rendering it', async () => {
    const path = `${workspace.id}/${request.id}/photo-a.jpg`;
    mocks.results.request_attachments = { data: [{ id: 'photo-a', workspace_id: workspace.id, request_id: request.id, file_name: 'material.jpg', kind: 'photo', object_path: path, status: 'uploaded', created_at: request.created_at }], error: null };
    mocks.sign.mockResolvedValue({ data: { signedUrl: `https://another.example/storage/v1/object/sign/request-files/${path}` }, error: null });
    render(<ServiceRequestDashboard workspace={workspace} />);
    await openEditor();
    await screen.findByText('material.jpg');
    await userEvent.setup().click(screen.getByRole('button', { name: /Prepare secure file link/ }));
    await screen.findByText('A secure file link could not be prepared. Refresh history and check your workspace access.');
    expect(screen.queryByRole('link', { name: /Open private file/ })).not.toBeInTheDocument();
  });
  it('requires a workspace and scopes queue, members and auxiliary reads to it', async () => {
    const { rerender } = render(<ServiceRequestDashboard workspace={null} />);
    expect(mocks.queries).toHaveLength(0);
    rerender(<ServiceRequestDashboard workspace={workspace} />);
    await screen.findByText('KN-EXAMPLE');
    for (const query of mocks.queries) expect(query.operations).toContainEqual(['eq', ['workspace_id', workspace.id]]);
    expect(mocks.queries.find(query => query.table === 'service_requests')?.operations).toContainEqual(['range', [0, 19]]);
  });

  it('sends scoped status, assignment, India-time follow-up and separate notes through the RPC', async () => {
    render(<ServiceRequestDashboard workspace={workspace} />);
    await openEditor();
    const user = userEvent.setup();
    await user.selectOptions(screen.getByLabelText('Request status'), 'reviewing');
    await user.selectOptions(screen.getByLabelText('Assign staff'), 'staff-a');
    fireEvent.change(screen.getByLabelText('Follow-up (India time)'), { target: { value: '2026-11-15T12:30' } });
    await user.type(screen.getByLabelText('Customer update'), 'We are reviewing the route.');
    await user.type(screen.getByLabelText('Internal staff note'), 'Check handling availability.');
    await user.click(screen.getByRole('button', { name: 'Save request update' }));
    expect(mocks.rpc).toHaveBeenCalledWith('staff_update_request', { p_workspace: workspace.id, p_request: request.id, p_status: 'reviewing', p_assigned: 'staff-a', p_followup: '2026-11-15T07:00:00.000Z', p_public_message: 'We are reviewing the route.', p_internal_note: 'Check handling availability.' });
    await screen.findByText('Request update confirmed.');
    for (const query of mocks.queries.filter(item => ['request_history', 'request_quotes'].includes(item.table))) {
      expect(query.operations).toContainEqual(['eq', ['workspace_id', workspace.id]]);
      expect(query.operations).toContainEqual(['eq', ['request_id', request.id]]);
    }
  });

  it('does not show success after a rejected update and keeps the draft note', async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: 'forbidden' } });
    render(<ServiceRequestDashboard workspace={workspace} />);
    await openEditor();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Internal staff note'), 'Keep this draft.');
    await user.click(screen.getByRole('button', { name: 'Save request update' }));
    await screen.findByText('The update was not confirmed. Refresh the request before retrying.');
    expect(screen.queryByText('Request update confirmed.')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Internal staff note')).toHaveValue('Keep this draft.');
  });

  it('requires a confirmed revision number before reporting quotation issuance', async () => {
    mocks.rpc.mockResolvedValue({ data: 3, error: null });
    render(<ServiceRequestDashboard workspace={workspace} />);
    await openEditor();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Quotation amount'), '12500.50');
    await user.type(screen.getByLabelText('Customer quotation and terms'), 'Confirmed subject to loading access.');
    await user.click(screen.getByRole('button', { name: 'Issue quotation revision' }));
    expect(mocks.rpc).toHaveBeenCalledWith('staff_issue_quote', { p_workspace: workspace.id, p_request: request.id, p_amount: 12500.5, p_currency: 'INR', p_text: 'Confirmed subject to loading access.' });
    await screen.findByText('Quotation revision 3 issued. It is available in private customer tracking.');
  });

  it('distinguishes provider acceptance from staff acknowledgement and scopes the acknowledgement', async () => {
    mocks.results.alert_jobs = { data: [{ id: 'job-a', workspace_id: workspace.id, request_id: request.id, state: 'delivered', attempts: 1, last_error: null, next_attempt_at: null, acknowledged_at: null, created_at: request.created_at }], error: null };
    render(<ServiceRequestDashboard workspace={workspace} />);
    await screen.findByText('Provider accepted');
    expect(screen.getByText(/does not prove a phone displayed it/)).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: /Acknowledge alert/ }));
    expect(mocks.rpc).toHaveBeenCalledWith('staff_ack_alert', { p_workspace: workspace.id, p_job: 'job-a' });
    await screen.findByText('Staff acknowledgement saved.');
  });
});

describe('follow-up dates', () => {
  it('preserves India time independently of the browser timezone and supports clearing', () => {
    expect(followUpInput('2026-11-14T18:30:00Z')).toBe('2026-11-15T00:00');
    expect(followUpIso('2026-11-15T00:00')).toBe('2026-11-14T18:30:00.000Z');
    expect(followUpIso('')).toBeNull();
    expect(followUpIso('2026-02-30T12:00')).toBeUndefined();
    expect(followUpIso('not-a-date')).toBeUndefined();
  });
});

it('reads only pickup requests for the selected workspace and refreshes on return', async () => {
  mocks.results.service_requests = { data: [], error: null, count: 0 };
  render(<ServiceRequestDashboard workspace={workspace} pickupsOnly />);
  await screen.findByText('No requests match these filters.');
  expect(screen.getByLabelText('Service')).toBeDisabled();
  const query = mocks.queries.find(q => q.table === 'service_requests');
  expect(query?.operations).toContainEqual(['eq', ['workspace_id', workspace.id]]);
  expect(query?.operations).toContainEqual(['eq', ['service', 'PICKUP']]);
  mocks.results.service_requests = { data: [{ ...request, service: 'PICKUP', reference: 'KN-PICKUP-TEST' }], error: null, count: 1 };
  fireEvent(document, new Event('visibilitychange'));
  expect(await screen.findByText(/KN-PICKUP-TEST/)).toBeVisible();
});
