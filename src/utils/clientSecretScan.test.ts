import { describe, expect, it } from 'vitest';
import { credentialKinds } from '../../scripts/check-client-secrets.mjs';
const token=(role:string)=>Buffer.from('{"alg":"HS256"}').toString('base64url')+'.'+Buffer.from(JSON.stringify({role})).toString('base64url')+'.synthetic_signature';
describe('client credential release guard',()=>{
 it('permits public client keys but detects privileged tokens without printing their values',()=>{
  expect(credentialKinds('sb_publishable_public_test_only '+token('anon'))).toEqual([]);
  expect(credentialKinds(token('service_role'))).toEqual(['privileged JWT']);
  expect(credentialKinds('sb_secret_synthetic_not_a_real_key')).toContain('Supabase secret');
  expect(credentialKinds('-----BEGIN PRIVATE KEY-----\n'+'A'.repeat(64)+'\n-----END PRIVATE KEY-----')).toContain('private key');
 });
});
