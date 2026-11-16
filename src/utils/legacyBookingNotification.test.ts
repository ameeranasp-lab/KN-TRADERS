import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const client = vi.fn(), resend = vi.fn(), provider = vi.fn();
type Handler = (request: Request) => Promise<Response>;
function loadLegacy(name: 'send-booking-notification' | 'update-booking-status', enabled?: string) {
  let handler: Handler;
  const source = readFileSync(`supabase/functions/${name}/index.ts`, 'utf8').replace(/^import .*;\n/gm, '');
  const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText;
  const env: Record<string, string | undefined> = { LEGACY_BOOKING_NOTIFICATIONS_ENABLED: enabled, SUPABASE_SERVICE_ROLE_KEY: 'server-secret' };
  new Function('Deno', 'serve', 'createClient', 'Resend', 'fetch', js)(
    { env: { get: (key: string) => env[key] } },
    (value: Handler) => { handler = value; }, client, resend, provider,
  );
  return handler!;
}

beforeEach(() => { vi.resetAllMocks(); });
describe.each(['send-booking-notification', 'update-booking-status'] as const)('%s retirement gate', name => {
  it.each([undefined, 'false', 'TRUE', '1'])('returns 410 without database or provider work when flag is %s', async flag => {
    const handler = loadLegacy(name, flag);
    for (const method of ['GET', 'POST']) {
      const request = new Request(`https://example.test/${name}?token=${'a'.repeat(64)}`, {
        method, headers: { authorization: 'Bearer server-secret' }, ...(method === 'POST' ? { body: 'invalid JSON and form data' } : {}),
      });
      const response = await handler(request);
      expect(response.status).toBe(410);
      expect(response.headers.get('Cache-Control')).toBe('no-store');
    }
    expect(client).not.toHaveBeenCalled();
    expect(resend).not.toHaveBeenCalled();
    expect(provider).not.toHaveBeenCalled();
  });

  it('preserves the prior guarded handler only for an explicit true rollback flag', async () => {
    const handler = loadLegacy(name, 'true');
    const response = await handler(new Request(`https://example.test/${name}`));
    expect(response.status).toBe(name === 'send-booking-notification' ? 401 : 400);
    expect(client).not.toHaveBeenCalled();
    expect(provider).not.toHaveBeenCalled();
  });
});
