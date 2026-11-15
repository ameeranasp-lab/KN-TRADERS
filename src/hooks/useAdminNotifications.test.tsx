import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type TestPush = { data?: Record<string, string>; messageId?: string };
const state = vi.hoisted(() => ({
  user: { id: '11111111-1111-4111-8111-111111111111' },
  from: vi.fn(), lookup: vi.fn(), save: vi.fn(), insert: vi.fn(), update: vi.fn(), invoke: vi.fn(), filters: vi.fn(),
  getToken: vi.fn(), requestPermission: vi.fn(), onMessage: vi.fn(), audioConstruct: vi.fn(),
  messages: [] as Array<(payload: TestPush) => void>, permission: 'granted',
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: state.user, isAdmin: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: state.from, functions: { invoke: state.invoke } } }));
vi.mock('firebase/app', () => ({ getApps: () => [], initializeApp: () => ({ name: 'kn-admin-push' }) }));
vi.mock('firebase/messaging', () => ({ getMessaging: () => ({}), getToken: state.getToken, isSupported: async () => true, onMessage: state.onMessage }));
vi.stubEnv('VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_APP_ID', '1:123:web:test');
vi.stubEnv('VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_VAPID_KEY', 'public-test-vapid');
vi.stubEnv('VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_WEB_API_KEY', 'public-test-api');
vi.stubEnv('VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_PROJECT_ID', 'test-project');
const { useAdminNotifications, safeAdminNotificationPath } = await import('./useAdminNotifications');
const WORKSPACE = '22222222-2222-4222-8222-222222222222';
const SUBSCRIPTION = '33333333-3333-4333-8333-333333333333';
const TEST = '44444444-4444-4444-8444-444444444444';
const CHALLENGE = 'a'.repeat(64);
const initialWorker = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');
const initialAgent = Object.getOwnPropertyDescriptor(navigator, 'userAgent');

beforeEach(() => {
  vi.clearAllMocks(); state.messages = []; state.permission = 'granted';
  state.requestPermission.mockResolvedValue('granted');
  state.lookup.mockResolvedValue({ data: null, error: null });
  state.save.mockResolvedValue({ data: { id: SUBSCRIPTION, verified_at: null }, error: null });
  state.invoke.mockResolvedValue({ data: { testId: TEST }, error: null });
  state.getToken.mockResolvedValue('private-device-token');
  state.onMessage.mockImplementation((_client, handler) => { state.messages.push(handler); return vi.fn(); });
  const read = { eq: state.filters, maybeSingle: state.lookup };
  state.filters.mockReturnValue(read);
  const write = { eq: vi.fn(), select: vi.fn(), single: state.save };
  write.eq.mockReturnValue(write); write.select.mockReturnValue(write);
  state.insert.mockReturnValue(write); state.update.mockReturnValue(write);
  state.from.mockReturnValue({ select: () => read, insert: state.insert, update: state.update });
  vi.stubGlobal('isSecureContext', true);
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  vi.stubGlobal('Notification', class { static get permission() { return state.permission; } static requestPermission = state.requestPermission; });
  Object.defineProperty(navigator, 'userAgent', { configurable: true, value: 'Test browser' });
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { register: vi.fn(async () => ({ showNotification: vi.fn(async () => undefined) })), addEventListener: vi.fn(), removeEventListener: vi.fn() } });
  window.history.replaceState(null, '', '/admin');
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
afterAll(() => {
  vi.unstubAllEnvs();
  if (initialWorker) Object.defineProperty(navigator, 'serviceWorker', initialWorker);
  else Reflect.deleteProperty(navigator, 'serviceWorker');
  if (initialAgent) Object.defineProperty(navigator, 'userAgent', initialAgent);
});

async function registered() {
  const hook = renderHook(() => useAdminNotifications(WORKSPACE));
  await waitFor(() => expect(hook.result.current.status).toBe('registered'));
  return hook;
}
function deliver(data: Record<string, string>) { state.messages[state.messages.length - 1]!({ data, messageId: 'test-message' }); }

describe('workspace phone alerts', () => {
  it('registers only the selected workspace and authenticated user without claiming verification', async () => {
    const { result } = await registered();
    expect(state.filters).toHaveBeenCalledWith('workspace_id', WORKSPACE);
    expect(state.filters).toHaveBeenCalledWith('user_id', state.user.id);
    expect(state.insert).toHaveBeenCalledWith(expect.objectContaining({ workspace_id: WORKSPACE, user_id: state.user.id, device_token: 'private-device-token' }));
    expect(state.insert.mock.calls[0][0]).not.toHaveProperty('verified_at');
    expect(result.current.subscriptionId).toBe(SUBSCRIPTION);
    expect(result.current.canAcknowledgeTest).toBe(false);
    expect(state.requestPermission).not.toHaveBeenCalled();
  });

  it('refreshes existing subscriptions using only client-editable fields', async () => {
    state.lookup.mockResolvedValue({ data: { id: SUBSCRIPTION, verified_at: '2026-11-14T10:00:00Z' }, error: null });
    state.save.mockResolvedValue({ data: { id: SUBSCRIPTION, verified_at: '2026-11-14T10:00:00Z' }, error: null });
    const { result } = renderHook(() => useAdminNotifications(WORKSPACE));
    await waitFor(() => expect(result.current.status).toBe('enabled'));
    expect(state.insert).not.toHaveBeenCalled();
    expect(Object.keys(state.update.mock.calls[0][0]).sort()).toEqual(['is_active', 'last_seen_at', 'platform']);
  });

  it('keeps a disconnected device off until the user enables it again', async () => {
    state.lookup.mockResolvedValue({ data: { id: SUBSCRIPTION, verified_at: null, is_active: false }, error: null });
    const { result } = renderHook(() => useAdminNotifications(WORKSPACE));
    await waitFor(() => expect(result.current.status).toBe('prompt'));
    expect(state.update).not.toHaveBeenCalled();
    expect(result.current.subscriptionId).toBeNull();
    await act(async () => { expect(await result.current.enable()).toBe(true); });
    expect(state.update).toHaveBeenCalledWith(expect.objectContaining({ is_active: true }));
    expect(result.current.status).toBe('registered');
  });

  it('requires Home Screen installation on iOS before requesting push permission', async () => {
    Object.defineProperty(navigator, 'userAgent', { configurable: true, value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' });
    const { result } = renderHook(() => useAdminNotifications(WORKSPACE));
    await waitFor(() => expect(result.current.status).toBe('install-required'));
    expect(state.requestPermission).not.toHaveBeenCalled();
    expect(state.getToken).not.toHaveBeenCalled();
    expect(state.from).not.toHaveBeenCalled();
  });

  it('cannot verify a test with its HTTP test ID; needs the push-only challenge and server confirmation', async () => {
    const { result } = await registered();
    await act(async () => { await result.current.sendTest(); });
    expect(result.current.testStatus).toBe('waiting');
    expect(result.current.canAcknowledgeTest).toBe(false);
    await act(async () => { expect(await result.current.acknowledgeTest()).toBe(false); });
    expect(state.invoke).toHaveBeenCalledTimes(1);
    act(() => deliver({ workspaceId: WORKSPACE, testId: TEST, testChallenge: CHALLENGE, notificationId: 'test-event' }));
    expect(result.current.canAcknowledgeTest).toBe(true);
    state.invoke.mockResolvedValueOnce({ data: {}, error: null });
    await act(async () => { expect(await result.current.acknowledgeTest()).toBe(false); });
    expect(result.current.status).toBe('registered');
    state.invoke.mockResolvedValueOnce({ data: { verified: true }, error: null });
    await act(async () => { expect(await result.current.acknowledgeTest()).toBe(true); });
    expect(state.invoke).toHaveBeenLastCalledWith('admin-push-test', { body: { workspaceId: WORKSPACE, subscriptionId: SUBSCRIPTION, action: 'ack', testId: TEST, challenge: CHALLENGE } });
    expect(result.current.status).toBe('enabled');
  });

  it('does not accept foreground messages from another workspace or without workspace metadata', async () => {
    const { result } = await registered();
    act(() => deliver({ workspaceId: '55555555-5555-4555-8555-555555555555', testId: TEST, testChallenge: CHALLENGE }));
    act(() => deliver({ testId: TEST, testChallenge: CHALLENGE }));
    expect(result.current.latestAlert).toBeNull();
    expect(result.current.canAcknowledgeTest).toBe(false);
  });

  it('creates foreground audio only after explicit opt-in and closes it when disabled', async () => {
    const close = vi.fn(async () => undefined);
    class OptInAudio {
      state = 'suspended'; currentTime = 0; destination = {}; onstatechange = null;
      constructor() { state.audioConstruct(); }
      resume = async () => { this.state = 'running'; };
      close = close;
      createOscillator = () => ({ type: '', frequency: { setValueAtTime: vi.fn() }, connect: vi.fn(), start: vi.fn(), stop: vi.fn() });
      createGain = () => ({ gain: { setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn() });
    }
    vi.stubGlobal('AudioContext', OptInAudio);
    const { result } = await registered();
    expect(state.audioConstruct).not.toHaveBeenCalled();
    await act(async () => { expect(await result.current.enableAudio()).toBe(true); });
    expect(state.audioConstruct).toHaveBeenCalledOnce();
    expect(result.current.audioStatus).toBe('enabled');
    act(() => result.current.disableAudio());
    expect(close).toHaveBeenCalledOnce();
    expect(result.current.audioStatus).toBe('off');
  });

  it('reads a push-click challenge from the fragment and immediately removes it from the URL', async () => {
    window.history.replaceState(null, '', `/admin?workspace=${WORKSPACE}#pushTest=${TEST}&challenge=${CHALLENGE}`);
    const { result } = await registered();
    expect(result.current.canAcknowledgeTest).toBe(true);
    expect(result.current.testStatus).toBe('received');
    expect(window.location.hash).toBe('');
    expect(window.location.search).not.toContain('challenge');
  });

  it('restricts notification navigation to administration routes on the same origin', () => {
    const origin = 'https://kntraders.com';
    expect(safeAdminNotificationPath('https://attacker.example/admin', origin)).toBe('/admin');
    expect(safeAdminNotificationPath('/administrator', origin)).toBe('/admin');
    expect(safeAdminNotificationPath('/admin/leads?workspace=example', origin)).toBe('/admin/leads?workspace=example');
  });
});
