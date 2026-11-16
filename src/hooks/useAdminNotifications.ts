import { useCallback, useEffect, useRef, useState } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, isSupported, onMessage, type Messaging } from 'firebase/messaging';
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

type NotificationStatus = 'checking' | 'workspace-required' | 'login-required' | 'not-configured' | 'unsupported' | 'install-required' | 'open-in-new-tab' | 'prompt' | 'registered' | 'enabled' | 'denied' | 'error';
type TestStatus = 'idle' | 'requesting' | 'waiting' | 'received' | 'acknowledging' | 'verified' | 'error';
type AudioStatus = 'off' | 'enabled' | 'unavailable';
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
type ForegroundAlert = { title: string; body: string; path: string };
type PushSubscription = { id: string; workspace_id: string; user_id: string; device_token: string; platform: string; is_active: boolean; last_seen_at: string; verified_at: string | null; created_at: string; updated_at: string };
// This narrow client contract accompanies the workspace migration; generated legacy types remain separate.
type PushDatabase = { public: { Tables: { admin_push_subscriptions: { Row: PushSubscription; Insert: Omit<PushSubscription, 'id' | 'created_at' | 'updated_at' | 'verified_at'>; Update: Partial<Pick<PushSubscription, 'platform' | 'is_active' | 'last_seen_at'>>; Relationships: [] } }; Views: Record<never, never>; Functions: Record<never, never> } };
const pushClient = supabase as unknown as SupabaseClient<PushDatabase>;
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const TEST_CHALLENGE = /^[0-9a-f]{64}$/i;
const appId = import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_APP_ID;
const vapidKey = import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_VAPID_KEY;
const firebaseConfig = {
  apiKey: import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_WEB_API_KEY,
  projectId: import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_PROJECT_ID,
  appId,
  messagingSenderId: appId?.split(':')[1] ?? '',
};
const configured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && appId && vapidKey && firebaseConfig.messagingSenderId);
const isInstalled = () => typeof window !== 'undefined' && (Boolean(window.matchMedia?.('(display-mode: standalone)').matches) || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
const isIosDevice = () => typeof navigator !== 'undefined' && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

/** Notification destinations stay on this origin's authenticated administration routes. */
export function safeAdminNotificationPath(value: unknown, origin = window.location.origin) {
  try {
    const url = new URL(typeof value === 'string' ? value : '/admin', origin);
    if (url.origin !== origin || (url.pathname !== '/admin' && !url.pathname.startsWith('/admin/'))) return '/admin';
    return url.pathname + url.search + url.hash;
  } catch { return '/admin'; }
}

function playChime(context: AudioContext) {
  if (context.state !== 'running') return;
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(660, now);
  oscillator.frequency.setValueAtTime(880, now + .16);
  gain.gain.setValueAtTime(.001, now);
  gain.gain.linearRampToValueAtTime(.1, now + .025);
  gain.gain.exponentialRampToValueAtTime(.001, now + .5);
  oscillator.connect(gain); gain.connect(context.destination);
  oscillator.start(now); oscillator.stop(now + .55);
}

export function useAdminNotifications(workspaceId?: string) {
  const { user } = useAuth();
  const [status, setStatus] = useState<NotificationStatus>('checking');
  const [subscriptionId, setSubscriptionId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [installed, setInstalled] = useState(isInstalled);
  const [ios] = useState(isIosDevice);
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null);
  const [audioStatus, setAudioStatus] = useState<AudioStatus>('off');
  const [testStatus, setTestStatus] = useState<TestStatus>('idle');
  const [testId, setTestId] = useState<string | null>(null);
  const [canAcknowledgeTest, setCanAcknowledgeTest] = useState(false);
  const [latestAlert, setLatestAlert] = useState<ForegroundAlert | null>(null);
  const generation = useRef(0);
  const registration = useRef<ServiceWorkerRegistration | null>(null);
  const messaging = useRef<Messaging | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const pendingTest = useRef<string | null>(null);
  const received = useRef(new Set<string>());
  const receivedTest = useRef<{ id: string; challenge: string } | null>(null);
  const openedTest = useRef<{ workspace: string; id: string; challenge: string } | null>(null);

  const rememberTest = useCallback((value: string | null) => {
    pendingTest.current = value;
    setTestId(value);
  }, []);
  const rememberReceivedTest = useCallback((id: string, challenge: string) => {
    if (!UUID.test(id) || !TEST_CHALLENGE.test(challenge)) return;
    receivedTest.current = { id, challenge };
    rememberTest(id); setCanAcknowledgeTest(true); setTestStatus('received');
  }, [rememberTest]);

  const registerToken = useCallback(async (reactivate = false) => {
    const attempt = ++generation.current;
    const current = () => attempt === generation.current;
    setError('');
    if (!workspaceId || !UUID.test(workspaceId)) { setStatus('workspace-required'); return false; }
    if (!user) { setStatus('login-required'); return false; }
    if (window.top !== window.self) { setStatus('open-in-new-tab'); return false; }
    if (isIosDevice() && !isInstalled()) { setStatus('install-required'); return false; }
    if (!window.isSecureContext || !('Notification' in window) || !('serviceWorker' in navigator)) { setStatus('unsupported'); return false; }
    if (!configured) { setStatus('not-configured'); return false; }
    if (Notification.permission === 'denied') { setStatus('denied'); return false; }
    if (Notification.permission !== 'granted') { setStatus('prompt'); return false; }
    setStatus('checking');
    try {
      if (!(await isSupported())) { if (current()) setStatus('unsupported'); return false; }
      if (!current()) return false;
      const query = new URLSearchParams(firebaseConfig).toString();
      const worker = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${query}`, { scope: '/' });
      const app = getApps().find(value => value.name === 'kn-admin-push') ?? initializeApp(firebaseConfig, 'kn-admin-push');
      const client = getMessaging(app);
      const token = await getToken(client, { vapidKey, serviceWorkerRegistration: worker });
      if (!current()) return false;
      if (!token) throw new Error('No push subscription was returned.');
      const payload = { workspace_id: workspaceId, user_id: user.id, device_token: token, platform: navigator.userAgent.slice(0, 500), is_active: true, last_seen_at: new Date().toISOString() };
      const findExisting = () => pushClient.from('admin_push_subscriptions').select('id,verified_at,is_active')
        .eq('workspace_id', workspaceId).eq('user_id', user.id).eq('device_token', token).maybeSingle();
      const lookup = await findExisting();
      let existing = lookup.data;
      if (lookup.error) throw new Error('This phone could not be checked.');
      let data: Pick<PushSubscription, 'id' | 'verified_at'> | null = null;
      let saveError: { code?: string } | null = null;
      if (!existing) {
        const inserted = await pushClient.from('admin_push_subscriptions').insert(payload).select('id,verified_at').single();
        data = inserted.data; saveError = inserted.error;
        if (saveError?.code === '23505') {
          const concurrent = await findExisting();
          if (concurrent.error) throw new Error('This phone could not be checked.');
          existing = concurrent.data;
        }
      }
      if (existing) {
        if (existing.is_active === false && !reactivate) {
          if (current()) { setSubscriptionId(null); setStatus('prompt'); }
          return false;
        }
        const updated = await pushClient.from('admin_push_subscriptions')
          .update({ platform: payload.platform, is_active: true, last_seen_at: payload.last_seen_at })
          .eq('id', existing.id).eq('workspace_id', workspaceId).eq('user_id', user.id).select('id,verified_at').single();
        data = updated.data; saveError = updated.error;
      }
      if (!current()) return false;
      if (saveError || !data || typeof data.id !== 'string') throw new Error('This phone could not be registered.');
      registration.current = worker;
      messaging.current = client;
      setSubscriptionId(data.id);
      setStatus(data.verified_at ? 'enabled' : 'registered');
      return true;
    } catch {
      if (current()) { setStatus('error'); setError('This phone could not be registered. Check the connection and retry.'); }
      return false;
    }
  }, [workspaceId, user]);

  const enable = useCallback(async () => {
    if (!workspaceId || !UUID.test(workspaceId) || !user) return registerToken();
    if (window.top !== window.self || (isIosDevice() && !isInstalled()) || !('Notification' in window) || !configured) return registerToken();
    // Called directly by the Enable button: permission remains a user-gesture action.
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') { setStatus(permission === 'denied' ? 'denied' : 'prompt'); return false; }
      return registerToken(true);
    } catch { setStatus('error'); setError('Notification permission could not be requested.'); return false; }
  }, [workspaceId, user, registerToken]);

  useEffect(() => {
    setSubscriptionId(null); setLatestAlert(null); setTestStatus('idle'); rememberTest(null); setCanAcknowledgeTest(false); receivedTest.current = null; received.current.clear();
    void registerToken();
    return () => { generation.current += 1; };
  }, [registerToken, rememberTest]);

  useEffect(() => {
    const readOpenedTest = () => {
      const url = new URL(window.location.href);
      const fragment = new URLSearchParams(url.hash.slice(1));
      if (fragment.has('pushTest')) {
        const id = fragment.get('pushTest') || '', challenge = fragment.get('challenge') || '';
        if (UUID.test(id) && TEST_CHALLENGE.test(challenge)) openedTest.current = { workspace: url.searchParams.get('workspace') || workspaceId || '', id, challenge };
        fragment.delete('pushTest'); fragment.delete('challenge'); url.hash = fragment.toString();
        window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      }
      if (openedTest.current?.workspace === workspaceId) {
        rememberReceivedTest(openedTest.current.id, openedTest.current.challenge);
        openedTest.current = null;
      }
    };
    readOpenedTest();
    window.addEventListener('hashchange', readOpenedTest);
    return () => window.removeEventListener('hashchange', readOpenedTest);
  }, [workspaceId, rememberReceivedTest]);

  useEffect(() => {
    const beforeInstall = (event: Event) => { event.preventDefault(); setInstallPrompt(event as InstallPrompt); };
    const didInstall = () => { setInstalled(true); setInstallPrompt(null); };
    window.addEventListener('beforeinstallprompt', beforeInstall);
    window.addEventListener('appinstalled', didInstall);
    return () => { window.removeEventListener('beforeinstallprompt', beforeInstall); window.removeEventListener('appinstalled', didInstall); };
  }, []);

  const install = useCallback(async () => {
    if (!installPrompt) return;
    try { await installPrompt.prompt(); await installPrompt.userChoice; } catch { setError('Use your browser menu to install the app.'); } finally { setInstallPrompt(null); }
  }, [installPrompt]);

  const enableAudio = useCallback(async () => {
    try {
      const Constructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Constructor) throw new Error('Audio is unavailable.');
      audio.current ??= new Constructor();
      const context = audio.current;
      context.onstatechange = () => { if (audio.current === context) setAudioStatus(context.state === 'running' ? 'enabled' : 'off'); };
      await audio.current.resume();
      if (audio.current.state !== 'running') throw new Error('Audio is blocked.');
      playChime(audio.current); setAudioStatus('enabled');
      return true;
    } catch { setAudioStatus('unavailable'); return false; }
  }, []);
  const disableAudio = useCallback(() => { if (audio.current) { audio.current.onstatechange = null; void audio.current.close(); } audio.current = null; setAudioStatus('off'); }, []);
  useEffect(() => () => { if (audio.current) { audio.current.onstatechange = null; void audio.current.close(); } }, []);

  useEffect(() => {
    if (!subscriptionId || !messaging.current || !['registered', 'enabled'].includes(status)) return;
    return onMessage(messaging.current, payload => {
      const data = payload.data ?? {};
      if (data.workspaceId !== workspaceId) return;
      const key = data.notificationId || payload.messageId;
      if (key && received.current.has(key)) return;
      if (key) { received.current.add(key); if (received.current.size > 100) received.current.delete(received.current.values().next().value!); }
      const path = safeAdminNotificationPath(data.path);
      const title = (payload.notification?.title || data.title || 'New workspace enquiry').slice(0, 100);
      const body = (payload.notification?.body || data.body || 'Open your workspace to review the enquiry.').slice(0, 180);
      setLatestAlert({ title, body, path });
      if (data.testId && data.testChallenge) rememberReceivedTest(data.testId, data.testChallenge);
      if (document.visibilityState !== 'visible') return;
      if (audio.current?.state === 'running') playChime(audio.current);
      if (Notification.permission === 'granted' && registration.current) {
        void registration.current.showNotification(title, { body, icon: '/admin-icon-192.png', tag: key || 'workspace-alert', data: { path, workspaceId, testId: data.testId || '', testChallenge: data.testChallenge || '' }, silent: audio.current?.state === 'running' })
          .catch(() => setError('The alert reached this app, but the system notification could not be displayed.'));
      }
    });
  }, [status, subscriptionId, workspaceId, rememberReceivedTest]);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const opened = (event: MessageEvent) => {
      const data = event.data;
      if (data?.type !== 'ADMIN_PUSH_OPENED' || data.workspaceId !== workspaceId || !UUID.test(data.testId || '')) return;
      rememberReceivedTest(data.testId, data.testChallenge || '');
    };
    navigator.serviceWorker.addEventListener('message', opened);
    return () => navigator.serviceWorker.removeEventListener('message', opened);
  }, [workspaceId, rememberReceivedTest]);

  const sendTest = useCallback(async () => {
    if (!workspaceId || !subscriptionId) return false;
    const context = generation.current;
    setError(''); setTestStatus('requesting');
    try {
      const { data, error: testError } = await supabase.functions.invoke('admin-push-test', { body: { workspaceId, subscriptionId, action: 'send' } });
      if (context !== generation.current) return false;
      if (testError || !UUID.test(data?.testId || '')) throw new Error('Test unavailable.');
      rememberTest(data.testId);
      const provedReceipt = receivedTest.current?.id === data.testId;
      setCanAcknowledgeTest(provedReceipt); setTestStatus(provedReceipt ? 'received' : 'waiting');
      return true;
    } catch { if (context === generation.current) { setTestStatus('error'); setError('The test could not be requested. Delivery is not verified.'); } return false; }
  }, [workspaceId, subscriptionId, rememberTest]);

  const acknowledgeTest = useCallback(async () => {
    if (!workspaceId || !subscriptionId || !pendingTest.current || receivedTest.current?.id !== pendingTest.current) return false;
    const context = generation.current;
    setError(''); setTestStatus('acknowledging');
    try {
      const { data, error: ackError } = await supabase.functions.invoke('admin-push-test', { body: { workspaceId, subscriptionId, action: 'ack', testId: pendingTest.current, challenge: receivedTest.current.challenge } });
      if (context !== generation.current) return false;
      if (ackError || data?.verified !== true) throw new Error('Acknowledgement unavailable.');
      setTestStatus('verified'); setStatus('enabled');
      return true;
    } catch { if (context === generation.current) { setTestStatus('error'); setError('Your confirmation could not be saved. Delivery remains unverified.'); } return false; }
  }, [workspaceId, subscriptionId]);

  const disable = useCallback(async () => {
    if (!workspaceId || !subscriptionId || !user) return false;
    const context = generation.current;
    try {
      const { error: disableError } = await pushClient.from('admin_push_subscriptions').update({ is_active: false }).eq('id', subscriptionId).eq('workspace_id', workspaceId).eq('user_id', user.id);
      if (context !== generation.current) return false;
      if (disableError) throw new Error('Disconnect unavailable.');
      setSubscriptionId(null); setStatus('prompt'); disableAudio();
      return true;
    } catch { if (context === generation.current) setError('This phone could not be disconnected. Please retry.'); return false; }
  }, [workspaceId, subscriptionId, user, disableAudio]);

  return { status, enable, retry: registerToken, disable, installed, ios, canInstall: Boolean(installPrompt), install, subscriptionId, audioStatus, enableAudio, disableAudio, testStatus, testId, canAcknowledgeTest, sendTest, acknowledgeTest, latestAlert, error };
}
