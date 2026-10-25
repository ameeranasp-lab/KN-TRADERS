import { useCallback, useEffect, useState } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

type NotificationStatus = 'checking' | 'error' | 'not-configured' | 'unsupported' | 'open-in-new-tab' | 'prompt' | 'enabled' | 'denied';

const appId = import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_APP_ID;
const vapidKey = import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_VAPID_KEY;
const firebaseConfig = {
  apiKey: import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_WEB_API_KEY,
  projectId: import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_PROJECT_ID,
  appId,
  messagingSenderId: appId?.split(':')[1] ?? '',
};

export function useAdminNotifications() {
  const { user, isAdmin } = useAuth();
  const [status, setStatus] = useState<NotificationStatus>('checking');

  const registerToken = useCallback(async () => {
    if (!user || !isAdmin) return false;
    if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !appId || !vapidKey || !firebaseConfig.messagingSenderId) {
      setStatus('not-configured');
      return false;
    }
    if (!('Notification' in window) || !(await isSupported())) {
      setStatus('unsupported');
      return false;
    }
    if (window.top !== window.self) {
      setStatus('open-in-new-tab');
      return false;
    }
    if (Notification.permission === 'denied') {
      setStatus('denied');
      return false;
    }
    if (Notification.permission !== 'granted') {
      setStatus('prompt');
      return false;
    }

    const query = new URLSearchParams(firebaseConfig).toString();
    const registration = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${query}`);
    const app = getApps()[0] ?? initializeApp(firebaseConfig);
    const messaging = getMessaging(app);
    const token = await getToken(messaging, { vapidKey, serviceWorkerRegistration: registration });
    if (!token) {
      setStatus('denied');
      return false;
    }
    const { error } = await supabase.from('admin_push_subscriptions').upsert({
      user_id: user.id,
      device_token: token,
      platform: navigator.userAgent,
      is_active: true,
      last_seen_at: new Date().toISOString(),
    }, { onConflict: 'device_token' });
    if (error) throw error;
    setStatus('enabled');
    return true;
  }, [user, isAdmin]);

  const enable = useCallback(async () => {
    if (!('Notification' in window)) {
      setStatus('unsupported');
      return false;
    }
    try {
    if (window.top !== window.self) {
      setStatus('open-in-new-tab');
      return false;
    }
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      setStatus('denied');
      return false;
    }
    return await registerToken();
    } catch (error) {
      console.error('Could not enable booking alerts:', error);
      setStatus('error');
      return false;
    }
  }, [registerToken]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    void registerToken().catch((error) => { console.error('Booking alert registration failed:', error); setStatus('error'); });
  }, [user, isAdmin, registerToken]);

  useEffect(() => {
    if (status !== 'enabled' || !getApps().length) return;
    const unsubscribe = onMessage(getMessaging(getApps()[0]), (payload) => {
      if (Notification.permission !== 'granted') return;
      const notification = new Notification(payload.notification?.title ?? 'New pickup request', {
        body: payload.notification?.body,
        icon: '/admin-icon-192.png',
        tag: payload.data?.bookingId ?? 'new-booking',
      });
      notification.onclick = () => {
        window.focus();
        window.location.assign(payload.data?.path ?? '/admin');
      };
    });
    return unsubscribe;
  }, [status]);

  return { status, enable };
}