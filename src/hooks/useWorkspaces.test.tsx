import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  auth: { user: { id: 'staff-a' } as { id: string } | null, loading: false },
  results: {} as Record<string, unknown>,
  queries: [] as { table: string; operations: [string, unknown[]][] }[],
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => mocks.auth }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: (table: string) => {
    const query = { table, operations: [] as [string, unknown[]][] };
    mocks.queries.push(query);
    const chain: Record<string, unknown> = {};
    for (const operation of ['select', 'eq', 'in', 'order']) chain[operation] = (...args: unknown[]) => { query.operations.push([operation, args]); return chain; };
    chain.then = (resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) => {
      const value = mocks.results[table];
      return Promise.resolve(typeof value === 'function' ? value() : value ?? { data: [], error: null }).then(resolve, reject);
    };
    return chain;
  },
} }));
import { useWorkspaces } from './useWorkspaces';

const workspaces = [{ id: 'workspace-a', slug: 'kn-traders', name: 'KN Traders' }, { id: 'workspace-b', slug: 'other', name: 'Another business' }];
const memberships = workspaces.map(row => ({ workspace_id: row.id, user_id: 'staff-a', role: 'staff' }));
beforeEach(() => {
  window.history.replaceState({}, '', '/admin');
  mocks.auth = { user: { id: 'staff-a' }, loading: false };
  mocks.queries = [];
  mocks.results = { workspace_memberships: { data: memberships, error: null }, workspaces: { data: workspaces, error: null } };
});
afterEach(() => { cleanup(); window.history.replaceState({}, '', '/'); });

describe('verified workspace access', () => {
  it('honors a notification workspace only after verifying its membership', async () => {
    window.history.replaceState({}, '', '/admin?workspace=workspace-b');
    const { result } = renderHook(() => useWorkspaces());
    expect(result.current.activeWorkspace).toBeNull();
    await waitFor(() => expect(result.current.activeWorkspaceId).toBe('workspace-b'));
    act(() => result.current.selectWorkspace('workspace-a'));
    expect(result.current.activeWorkspaceId).toBe('workspace-a');
    await act(async () => { await result.current.refresh(); });
    expect(result.current.activeWorkspaceId).toBe('workspace-a');
  });

  it('ignores a notification workspace outside the verified membership list', async () => {
    window.history.replaceState({}, '', '/admin?workspace=outsider-workspace');
    const { result } = renderHook(() => useWorkspaces());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.activeWorkspaceId).toBe('workspace-a');
    expect(mocks.queries[1].operations).toContainEqual(['in', ['id', ['workspace-a', 'workspace-b']]]);
  });
  it('queries the signed-in membership first and only permits known workspace selections', async () => {
    const { result } = renderHook(() => useWorkspaces());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(mocks.queries[0]).toEqual({ table: 'workspace_memberships', operations: [['select', ['workspace_id,user_id,role']], ['eq', ['user_id', 'staff-a']]] });
    expect(mocks.queries[1].operations).toContainEqual(['in', ['id', ['workspace-a', 'workspace-b']]]);
    expect(result.current.activeWorkspaceId).toBe('workspace-a');
    act(() => result.current.selectWorkspace('not-a-membership'));
    expect(result.current.activeWorkspaceId).toBe('workspace-a');
    act(() => result.current.selectWorkspace('workspace-b'));
    expect(result.current.activeWorkspace?.name).toBe('Another business');
  });

  it('does not query workspaces when the user has no membership', async () => {
    mocks.results.workspace_memberships = { data: [], error: null };
    const { result } = renderHook(() => useWorkspaces());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.workspaces).toEqual([]);
    expect(result.current.activeWorkspace).toBeNull();
    expect(mocks.queries.map(query => query.table)).toEqual(['workspace_memberships']);
  });

  it('keeps a missing workspace schema as an access error and permits a later verified retry', async () => {
    mocks.results.workspace_memberships = { data: null, error: { code: 'PGRST205', message: 'Could not find the table public.workspace_memberships in the schema cache' } };
    const { result } = renderHook(() => useWorkspaces());
    await waitFor(() => expect(result.current.error).toMatch(/could not be verified/));
    expect(result.current.workspaces).toEqual([]);
    expect(result.current.activeWorkspace).toBeNull();
    expect(mocks.queries.map(query => query.table)).toEqual(['workspace_memberships']);
    mocks.results.workspace_memberships = { data: memberships, error: null };
    await act(async () => { await result.current.refresh(); });
    expect(result.current.error).toBeNull();
    expect(result.current.activeWorkspaceId).toBe('workspace-a');
  });

  it('clears private workspace state on logout and fails closed on an access error', async () => {
    const { result, rerender } = renderHook(() => useWorkspaces());
    await waitFor(() => expect(result.current.workspaces).toHaveLength(2));
    mocks.auth.user = null;
    rerender();
    expect(result.current.workspaces).toEqual([]);
    expect(result.current.activeWorkspace).toBeNull();
    mocks.auth.user = { id: 'staff-b' };
    mocks.results.workspace_memberships = { data: null, error: { message: 'denied' } };
    rerender();
    await waitFor(() => expect(result.current.error).toMatch(/could not be verified/));
    expect(result.current.activeWorkspace).toBeNull();
    expect(result.current.workspaces).toEqual([]);
  });

  it('discards a previous account response that arrives after an account switch', async () => {
    let finishPrevious: (value: unknown) => void = () => {};
    mocks.results.workspace_memberships = () => new Promise(resolve => { finishPrevious = resolve; });
    const { result, rerender } = renderHook(() => useWorkspaces());
    await waitFor(() => expect(mocks.queries).toHaveLength(1));
    mocks.auth.user = { id: 'staff-b' };
    mocks.results.workspace_memberships = { data: [], error: null };
    rerender();
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => { finishPrevious({ data: memberships, error: null }); });
    expect(result.current.workspaces).toEqual([]);
    expect(result.current.activeWorkspaceId).toBeNull();
    expect(mocks.queries.some(query => query.table === 'workspaces')).toBe(false);
  });

  it('waits for authentication to finish before requesting membership', async () => {
    mocks.auth.loading = true;
    const { result, rerender } = renderHook(() => useWorkspaces());
    expect(result.current.loading).toBe(true);
    expect(mocks.queries).toHaveLength(0);
    mocks.auth.loading = false;
    rerender();
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.workspaces).toHaveLength(2);
  });
});
