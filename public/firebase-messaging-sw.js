/* Notification navigation is restricted to this origin's authenticated admin routes. */
const isUuid = value => typeof value === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
const adminUrl = data => {
  let url;
  try { url = new URL(typeof data.path === 'string' ? data.path : '/admin', self.location.origin); } catch { url = new URL('/admin', self.location.origin); }
  if (url.origin !== self.location.origin || (url.pathname !== '/admin' && !url.pathname.startsWith('/admin/'))) url = new URL('/admin', self.location.origin);
  if (isUuid(data.workspaceId)) url.searchParams.set('workspace', data.workspaceId);
  if (isUuid(data.testId) && typeof data.testChallenge === 'string' && /^[0-9a-f]{64}$/i.test(data.testChallenge)) url.hash = new URLSearchParams({ pushTest: data.testId, challenge: data.testChallenge }).toString();
  return url.href;
};

// Register before Firebase imports so its default handler cannot open an unchecked URL.
self.addEventListener('notificationclick', event => {
  event.stopImmediatePropagation();
  event.notification.close();
  const data = event.notification.data?.FCM_MSG?.data || event.notification.data || {};
  const destination = adminUrl(data);
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find(client => {
      const url = new URL(client.url);
      return url.origin === self.location.origin && (url.pathname === '/admin' || url.pathname.startsWith('/admin/'));
    });
    if (existing) {
      await existing.navigate(destination);
      await existing.focus();
      existing.postMessage({ type: 'ADMIN_PUSH_OPENED', workspaceId: data.workspaceId || '', testId: data.testId || '', testChallenge: data.testChallenge || '' });
    } else { await clients.openWindow(destination); }
  })());
});

importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');
const options = Object.fromEntries(new URL(self.location).searchParams);
if (options.apiKey && options.projectId && options.appId && options.messagingSenderId) {
  firebase.initializeApp(options);
  firebase.messaging().onBackgroundMessage(payload => {
    // Notification payloads are displayed by FCM itself. Data-only payloads need display here.
    if (payload.notification) return;
    const data = payload.data || {};
    if (!isUuid(data.workspaceId)) return;
    const title = String(data.title || 'New workspace enquiry').slice(0, 100);
    const body = String(data.body || 'Open your workspace to review the enquiry.').slice(0, 180);
    return self.registration.showNotification(title, {
      body,
      icon: '/admin-icon-192.png',
      badge: '/admin-icon-192.png',
      tag: data.notificationId || data.testId || payload.messageId || 'workspace-alert',
      data: { path: adminUrl(data), workspaceId: data.workspaceId || '', testId: data.testId || '', testChallenge: data.testChallenge || '' },
      silent: false,
    });
  });
}
