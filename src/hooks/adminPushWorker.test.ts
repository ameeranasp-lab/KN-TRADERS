import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const WORKSPACE = '22222222-2222-4222-8222-222222222222';
const TEST = '44444444-4444-4444-8444-444444444444';
const CHALLENGE = 'a'.repeat(64);
const source = readFileSync('public/firebase-messaging-sw.js', 'utf8');
type PushPayload = { data?: Record<string, string>; notification?: { title?: string }; messageId?: string };
type PushClick = {
  stopImmediatePropagation: () => void;
  notification: { close: () => void; data?: Record<string, string> };
  waitUntil: (promise: Promise<void>) => void;
};

function loadWorker() {
  const events = new Map<string, (event: PushClick) => void>();
  let background: (payload: PushPayload) => unknown = () => undefined;
  const showNotification = vi.fn(async (_title: string, _options: NotificationOptions) => undefined);
  const openWindow = vi.fn(async (_url: string) => undefined);
  const matchAll = vi.fn(async () => []);
  const worker = {
    location: new URL('https://kntraders.com/firebase-messaging-sw.js?apiKey=public&projectId=kn&appId=app&messagingSenderId=123'),
    registration: { showNotification },
    addEventListener: (type: string, callback: (event: PushClick) => void) => events.set(type, callback),
  };
  runInNewContext(source, {
    self: worker, URL, URLSearchParams, clients: { matchAll, openWindow }, importScripts: vi.fn(),
    firebase: { initializeApp: vi.fn(), messaging: () => ({ onBackgroundMessage: (callback: typeof background) => { background = callback; } }) },
  });
  return { showNotification, openWindow, matchAll, events, background: (payload: PushPayload) => background(payload) };
}

describe('admin push service worker', () => {
  it('displays data-only workspace messages once and leaves notification payloads to FCM', async () => {
    const worker = loadWorker();
    await worker.background({ data: { workspaceId: WORKSPACE, title: 'Workspace test', testId: TEST, testChallenge: CHALLENGE } });
    expect(worker.showNotification).toHaveBeenCalledTimes(1);
    const options = worker.showNotification.mock.calls[0][1];
    expect(options.data.testChallenge).toBe(CHALLENGE);
    expect(options.silent).toBe(false);
    await worker.background({ notification: { title: 'FCM auto display' }, data: { workspaceId: WORKSPACE } });
    await worker.background({ data: { title: 'No workspace' } });
    expect(worker.showNotification).toHaveBeenCalledTimes(1);
  });

  it('opens only same-origin admin routes and conveys the test proof in a fragment', async () => {
    const worker = loadWorker();
    let work = Promise.resolve();
    const event = {
      stopImmediatePropagation: vi.fn(),
      notification: { close: vi.fn(), data: { path: 'https://attacker.example/admin', workspaceId: WORKSPACE, testId: TEST, testChallenge: CHALLENGE } },
      waitUntil: (promise: Promise<void>) => { work = promise; },
    };
    worker.events.get('notificationclick')!(event);
    await work;
    expect(event.stopImmediatePropagation).toHaveBeenCalledOnce();
    const url = new URL(worker.openWindow.mock.calls[0][0]);
    expect(url.origin).toBe('https://kntraders.com');
    expect(url.pathname).toBe('/admin');
    expect(url.searchParams.get('workspace')).toBe(WORKSPACE);
    expect(url.searchParams.has('challenge')).toBe(false);
    expect(new URLSearchParams(url.hash.slice(1)).get('challenge')).toBe(CHALLENGE);
  });
});
