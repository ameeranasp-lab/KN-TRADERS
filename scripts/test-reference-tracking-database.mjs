/** OTP integration checks in a disposable local PostgreSQL 17 container. Never production. */
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';

const container = `kn-reference-otp-${Date.now()}`;
const docker = process.env.DOCKER_HOST || 'unix:///var/run/docker.sock';
const migration = 'supabase/migrations/20261115190313_reference_tracking_otp.sql';
const origin = 'https://kntraders.com', otherOrigin = 'https://other-otp.example';
const owner = '11111111-1111-4111-8111-111111111111';
const outsider = '22222222-2222-4222-8222-222222222222';
const hash = value => createHash('sha256').update(value).digest('hex');
const quote = value => `'${String(value).replaceAll("'", "''")}'`;
const literal = value => value === null ? 'null' : typeof value === 'boolean' ? String(value) : quote(value);
let checks = 0;
const check = (value, message) => { assert.ok(value, message); checks++; };
const same = (actual, expected, message) => { assert.deepEqual(actual, expected, message); checks++; };

function command(args, input = '') {
  return new Promise((resolve, reject) => {
    const child = spawn('docker', ['--host', docker, ...args], { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', error = '';
    child.stdout.on('data', chunk => { out += chunk; });
    child.stderr.on('data', chunk => { error += chunk; });
    child.on('error', reject);
    child.on('close', code => code === 0 ? resolve(out.trim()) : reject(new Error(error || out)));
    child.stdin.end(input);
  });
}
const sql = query => command(['exec', '-i', container, 'psql', '-qAt', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1'], query);
const as = (role, query, user = owner) => sql(`set role ${role};set request.jwt.claim.sub=${quote(user)};${query}`);
const scalar = async query => (await sql(query)).split('\n').at(-1);
const rpcSql = (name, args) => `select public.${name}(${args.map(literal).join(',')})`;
async function rpc(name, args) {
  const raw = await as('service_role', rpcSql(name, args));
  return raw === '' ? null : JSON.parse(raw);
}
const context = (fixture, challenge = null, from = fixture.origin) => rpc('reference_tracking_otp_context', [from, fixture.reference, challenge]);
const begin = (fixture, method = 'email', challenge = randomUUID(), codeHash = hash(challenge), workspace = fixture.workspace, from = fixture.origin) =>
  rpc('begin_reference_tracking_otp', [from, fixture.reference, workspace, challenge, method, codeHash]);
const finish = async (fixture, challenge, accepted, from = fixture.origin) =>
  (await as('service_role', rpcSql('finish_reference_tracking_otp', [from, fixture.reference, challenge, accepted]))) === 't';
const verify = (fixture, challenge, codeHash, workspace = fixture.workspace, from = fixture.origin) =>
  rpc('verify_reference_tracking_otp', [from, fixture.reference, workspace, challenge, codeHash]);
const row = async challenge => JSON.parse(await scalar(`select to_json(o) from private.reference_tracking_otps o where challenge_id=${quote(challenge)}`));
const deny = async promise => { await assert.rejects(promise); checks++; };

try {
  const migrationSql = await readFile(migration, 'utf8');
  assert.ok(migrationSql.trim(), 'The OTP migration must be complete before running this script.');
  await command(['run', '-d', '--name', container, '-e', 'POSTGRES_PASSWORD=local_test_only', 'postgres:17-alpine']);
  let ready = false;
  for (let attempt = 0; attempt < 30 && !ready; attempt++) {
    try { await command(['exec', container, 'pg_isready', '-h', '127.0.0.1', '-U', 'postgres']); ready = true; }
    catch { await new Promise(resolve => setTimeout(resolve, 200)); }
  }
  assert.ok(ready, 'Disposable PostgreSQL did not become ready.');
  await sql('create publication supabase_realtime');
  await sql(await readFile('supabase/tests/bootstrap.sql', 'utf8'));
  await sql(await readFile('supabase/migrations/20260731163424_623f3fe1-37ca-4990-82d6-70264a09743b.sql', 'utf8'));
  await sql('alter table public.live_scrap_rates add column is_active boolean not null default true');
  for (const file of ['20261114135033_service_workspaces.sql', '20261114140035_grade_rate_publications.sql', '20261114140345_private_request_attachments.sql']) {
    await sql(await readFile(`supabase/migrations/${file}`, 'utf8'));
  }
  await sql(migrationSql);
  const workspace = await scalar("select id from public.workspaces where slug='kn-traders'");
  const otherWorkspace = await scalar(`insert into public.workspaces(slug,name,public_origin) values('otp-other','Other OTP workspace',${quote(otherOrigin)}) returning id`);
  await sql(`insert into public.workspace_memberships values(${quote(otherWorkspace)},${quote(outsider)},'owner')`);

  let fixtureNumber = 0;
  async function fixture(options = {}) {
    const sequence = ++fixtureNumber, from = options.origin || origin;
    const email = options.email ?? `otp-${sequence}@example.test`;
    const phone = options.phone ?? `90000${String(sequence).padStart(5, '0')}`;
    const requestId = randomUUID(), secretHash = hash(`receipt-${requestId}`);
    const payload = { service: 'CONTACT', language: 'en', name: 'Synthetic OTP customer', email, phone, consent: true, details: { requirement: 'Synthetic OTP fixture; never a live enquiry.', location: 'PRIVATE_LOCATION_FIXTURE' } };
    const saved = await rpc('submit_service_request', [from, requestId, JSON.stringify(payload), secretHash, hash(requestId)]);
    const record = JSON.parse(await scalar(`select to_json(r) from public.service_requests r where reference=${quote(saved.reference)}`));
    return { origin: from, workspace: record.workspace_id, id: record.id, reference: saved.reference, email, phone, secretHash };
  }

  // Privileges, rather than hidden rows alone, protect all OTP internals.
  const access = await fixture();
  check(await scalar("select relrowsecurity from pg_class where oid='private.reference_tracking_otps'::regclass") === 't', 'Private OTP table enables RLS');
  const deniedCalls = [
    rpcSql('reference_tracking_otp_context', [origin, access.reference, null]),
    rpcSql('begin_reference_tracking_otp', [origin, access.reference, workspace, randomUUID(), 'email', hash('access')]),
    rpcSql('finish_reference_tracking_otp', [origin, access.reference, randomUUID(), true]),
    rpcSql('verify_reference_tracking_otp', [origin, access.reference, workspace, randomUUID(), hash('access')]),
  ];
  for (const role of ['anon', 'authenticated']) {
    await deny(as(role, 'select * from private.reference_tracking_otps'));
    for (const call of deniedCalls) await deny(as(role, call));
  }
  same(await context(access), { workspaceId: workspace, method: null }, 'Send context exposes only its workspace to the trusted edge');
  same(await context(access, null, otherOrigin), null, 'Reference lookup cannot cross workspace origin');
  same(await rpc('reference_tracking_otp_context', [origin, 'KN-FFFFFFFFFFFFFFFFFFFF', null]), null, 'Unknown reference has no trusted destination');

  // Only a saved contact is returned; both common Indian phone forms are canonical.
  const normalized = await fixture({ email: '  Saved.Contact@Example.Test  ', phone: '9876543210' });
  const emailId = randomUUID(), emailHash = hash('email-code');
  const emailReservation = await begin(normalized, 'email', emailId, emailHash);
  same(emailReservation, { destination: 'saved.contact@example.test', method: 'email' }, 'Email destination is canonical and comes from the stored request');
  const issuedEmail = await row(emailId);
  same(new Date(issuedEmail.expires_at).getTime() - new Date(issuedEmail.created_at).getTime(), 600000, 'A challenge expires exactly ten minutes after reservation');
  const smsId = randomUUID();
  same(await begin(normalized, 'sms', smsId, hash('sms-code')), { destination: '+919876543210', method: 'sms' }, 'Indian ten-digit SMS destination becomes E.164');
  const absentContact = await fixture({ email: '', phone: 'not-a-phone' });
  same(await begin(absentContact), null, 'Missing saved email cannot reserve a deliverable challenge');
  same(await begin(absentContact, 'sms'), null, 'Invalid saved phone cannot reserve a deliverable challenge');

  // Exact origin/workspace/challenge binding applies before verification attempts.
  check(await finish(normalized, emailId, true), 'Provider acceptance is recorded for the reserved email challenge');
  same(await verify(normalized, emailId, emailHash, otherWorkspace), null, 'A challenge cannot verify against another workspace');
  same(await verify(normalized, emailId, emailHash, workspace, otherOrigin), null, 'A challenge cannot verify on another origin');
  same(await begin(normalized, 'email', randomUUID(), hash('wrong-workspace'), otherWorkspace), null, 'A trusted-edge workspace mismatch cannot reserve a challenge');
  check(!(await finish(normalized, emailId, false, otherOrigin)), 'Wrong origin cannot invalidate another workspace challenge');
  same((await row(emailId)).attempts, 0, 'Cross-scope verification does not spend the legitimate challenge attempts');

  // Provider acceptance and a successful code are separate facts. Output must
  // exactly match the existing private-link customer projection.
  const safe = await fixture();
  const safeId = randomUUID(), safeHash = hash('snapshot-code');
  await begin(safe, 'email', safeId, safeHash);
  same(await verify(safe, safeId, safeHash), null, 'A code is unusable before provider acceptance');
  same((await row(safeId)).attempts, 0, 'Unaccepted code attempts do not consume a live verification budget');
  check((await row(safeId)).accepted_at === null, 'Reservation alone does not claim provider acceptance');
  await sql(`insert into public.request_history(workspace_id,request_id,event,public_message,internal_note) values
    (${quote(safe.workspace)},${quote(safe.id)},'reviewing','Public progress fixture','INTERNAL_SECRET_FIXTURE'),
    (${quote(safe.workspace)},${quote(safe.id)},'internal_note','','PRIVATE_HISTORY_FIXTURE');
    insert into public.request_quotes(workspace_id,request_id,revision,amount,currency,text,status) values
    (${quote(safe.workspace)},${quote(safe.id)},1,100,'INR','DRAFT_SECRET_FIXTURE','draft'),
    (${quote(safe.workspace)},${quote(safe.id)},2,200,'INR','Public issued quote fixture','issued');
    update public.service_requests set status='quoted' where id=${quote(safe.id)}`);
  check(await finish(safe, safeId, true), 'An accepted provider receipt unlocks code verification');
  check((await row(safeId)).accepted_at !== null, 'Accepted time is persisted separately');
  const expected = await rpc('track_service_request', [safe.origin, safe.reference, safe.secretHash]);
  const snapshot = await verify(safe, safeId, safeHash);
  same(snapshot, expected, 'OTP verification returns exactly the safe private-link projection');
  const serialized = JSON.stringify(snapshot);
  for (const secret of ['INTERNAL_SECRET_FIXTURE', 'PRIVATE_HISTORY_FIXTURE', 'DRAFT_SECRET_FIXTURE', safe.email, safe.phone, 'PRIVATE_LOCATION_FIXTURE', 'Synthetic OTP customer']) {
    check(!serialized.includes(secret), 'Customer projection excludes contacts, details and private history/quotes');
  }
  check(snapshot.history.some(item => item.public_message === 'Public progress fixture') && snapshot.quotes.length === 1 && snapshot.quotes[0].revision === 2, 'Public history and issued quotes remain available');
  same(await verify(safe, safeId, safeHash), null, 'A consumed code cannot be reused');
  check((await row(safeId)).consumed_at !== null, 'Successful verification atomically records consumption');

  const attempts = await fixture();
  const attemptsId = randomUUID(), correctHash = hash('correct-code');
  await begin(attempts, 'email', attemptsId, correctHash);
  await finish(attempts, attemptsId, true);
  for (let attempt = 1; attempt <= 5; attempt++) {
    same(await verify(attempts, attemptsId, hash('wrong-code')), null, `Wrong attempt ${attempt} returns no snapshot`);
    same((await row(attemptsId)).attempts, attempt, 'Wrong attempts commit instead of rolling back');
  }
  same(await verify(attempts, attemptsId, correctHash), null, 'Five failed attempts lock out even the correct code');
  same((await row(attemptsId)).attempts, 5, 'Locked challenge does not exceed five attempts');

  const parallelAttempts = await fixture(), parallelAttemptsId = randomUUID();
  await begin(parallelAttempts, 'email', parallelAttemptsId, correctHash);
  await finish(parallelAttempts, parallelAttemptsId, true);
  const wrongResults = await Promise.all(Array.from({ length: 12 }, () => verify(parallelAttempts, parallelAttemptsId, hash('parallel-wrong-code'))));
  check(wrongResults.every(value => value === null), 'Concurrent wrong guesses never return a snapshot');
  same((await row(parallelAttemptsId)).attempts, 5, 'Concurrent wrong guesses commit exactly five attempts');
  same(await verify(parallelAttempts, parallelAttemptsId, correctHash), null, 'Concurrent wrong guesses cannot race past the attempt lockout');

  const lastAttempt = await fixture(), lastAttemptId = randomUUID();
  await begin(lastAttempt, 'email', lastAttemptId, correctHash);
  await finish(lastAttempt, lastAttemptId, true);
  for (let attempt = 0; attempt < 4; attempt++) await verify(lastAttempt, lastAttemptId, hash('last-attempt-wrong'));
  check((await verify(lastAttempt, lastAttemptId, correctHash))?.reference === lastAttempt.reference, 'A correct fifth attempt can consume the final allowed attempt');
  same((await row(lastAttemptId)).attempts, 5, 'The successful final attempt is counted');

  const failure = await fixture(), failureId = randomUUID(), failureHash = hash('failed-provider-code');
  await begin(failure, 'email', failureId, failureHash);
  check(await finish(failure, failureId, false), 'A rejected provider delivery invalidates its code');
  check((await row(failureId)).invalidated_at !== null && (await row(failureId)).accepted_at === null, 'Failed provider does not record acceptance');
  check(!(await finish(failure, failureId, true)), 'A delayed provider acceptance cannot revive an invalidated challenge');
  same(await verify(failure, failureId, failureHash), null, 'Failed-provider code cannot verify');

  const expiry = await fixture(), expiryId = randomUUID(), expiryHash = hash('expired-code');
  await begin(expiry, 'email', expiryId, expiryHash);
  await finish(expiry, expiryId, true);
  await sql(`update private.reference_tracking_otps set created_at=now()-interval '11 minutes',expires_at=now()-interval '1 minute' where challenge_id=${quote(expiryId)}`);
  check(!(await finish(expiry, expiryId, true)), 'Expired challenge cannot later gain provider acceptance');
  same(await verify(expiry, expiryId, expiryHash), null, 'Expired challenge returns no snapshot');

  const concurrent = await fixture(), concurrentId = randomUUID(), concurrentHash = hash('one-use-code');
  await begin(concurrent, 'email', concurrentId, concurrentHash);
  await finish(concurrent, concurrentId, true);
  const snapshots = await Promise.all(Array.from({ length: 10 }, () => verify(concurrent, concurrentId, concurrentHash)));
  same(snapshots.filter(Boolean).length, 1, 'Concurrent verification yields exactly one status snapshot');
  same((await row(concurrentId)).attempts, 1, 'Concurrent replays do not consume more verification attempts');

  // Three sends are shared across methods and include failed/unfinished sends.
  const quota = await fixture();
  const failedId = randomUUID(); await begin(quota, 'email', failedId); await finish(quota, failedId, false);
  await begin(quota, 'sms'); await begin(quota, 'email');
  same(await begin(quota, 'sms'), null, 'Reference quota includes failed reservations and both contact methods');
  same(await scalar(`select count(*) from private.reference_tracking_otps where request_id=${quote(quota.id)}`), '3', 'Reference records at most three reservations per hour');
  const parallelQuota = await fixture();
  const reservations = await Promise.all(Array.from({ length: 12 }, (_, index) => begin(parallelQuota, index % 2 ? 'email' : 'sms')));
  same(reservations.filter(Boolean).length, 3, 'Concurrent reservation cannot exceed the three-per-reference quota');

  // A canonical email shared by several requests/business workspaces still has
  // one six-per-hour quota; a tenant boundary must not multiply delivery volume.
  const sharedEmail = 'shared-quota@example.test';
  const shared = await Promise.all([
    fixture({ email: sharedEmail }),
    fixture({ email: '  SHARED-QUOTA@EXAMPLE.TEST  ', origin: otherOrigin }),
    fixture({ email: sharedEmail }),
  ]);
  const sharedReservations = await Promise.all(shared.flatMap(item => Array.from({ length: 4 }, () => begin(item))));
  same(sharedReservations.filter(Boolean).length, 6, 'Concurrent canonical-contact quota is shared across requests and workspaces');
  const sharedCounts = await sql(`select request_id,count(*) from private.reference_tracking_otps where request_id in (${shared.map(item => quote(item.id)).join(',')}) group by request_id`);
  check(sharedCounts.split('\n').every(line => Number(line.split('|')[1]) <= 3), 'Shared-contact locking retains each reference quota');

  const smsShared = await Promise.all([
    fixture({ phone: '9123456789' }),
    fixture({ phone: '+919123456789', origin: otherOrigin }),
    fixture({ phone: '9123456789' }),
  ]);
  const smsReservations = await Promise.all(smsShared.flatMap(item => Array.from({ length: 4 }, () => begin(item, 'sms'))));
  same(smsReservations.filter(Boolean).length, 6, 'Equivalent E.164/Indian phone formats share the SMS contact quota');

  await sql(`update public.workspaces set active=false where id=${quote(otherWorkspace)}`);
  same(await context(shared[1]), null, 'Inactive workspace cannot begin a tracking-code flow');
  console.log(JSON.stringify({ passed: checks, database: 'PostgreSQL 17', isolated: true, productionWrites: false, providerCalls: false }, null, 2));
} finally {
  await command(['rm', '-f', container]).catch(() => {});
}
