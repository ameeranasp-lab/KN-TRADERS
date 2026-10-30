import postgres from 'postgres';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
// Creates and drops a new synthetic database; never points this at Supabase/production.
const url=new URL(process.env.LOCAL_POSTGRES_URL||'postgres://agent@127.0.0.1:55432/postgres');
assert(['127.0.0.1','localhost'].includes(url.hostname),'Only an isolated local PostgreSQL server is allowed');
const root=postgres(url.toString(),{max:1,onnotice:()=>{}});
const name=`kn_corporate_test_${randomUUID().replaceAll('-','')}`;
let db;
try {
 await root.unsafe(`create database ${name}`);
 url.pathname=`/${name}`;db=postgres(url.toString(),{max:12,onnotice:()=>{}});
 await db.unsafe(`do $$ begin if not exists(select from pg_roles where rolname='anon') then create role anon nologin; end if; if not exists(select from pg_roles where rolname='authenticated') then create role authenticated nologin; end if; if not exists(select from pg_roles where rolname='service_role') then create role service_role nologin; end if; end $$;
 create schema auth; create table auth.users(id uuid primary key); create type public.app_role as enum ('admin','user');
 create function auth.uid() returns uuid language sql stable as 'select nullif(current_setting(''request.jwt.claim.sub'',true),'''')::uuid';
 create function public.has_role(uuid,public.app_role) returns boolean language sql stable as 'select $1=''11111111-1111-4111-8111-111111111111''::uuid and $2=''admin''';
 grant usage on schema public,auth to anon,authenticated,service_role;
 insert into auth.users values('11111111-1111-4111-8111-111111111111');`);
 await db.unsafe(await readFile('supabase/migrations/20261030100000_business_enquiries.sql','utf8'));
 const payload={division:'LOGISTICS',name:'Synthetic customer',phone:'+919999999999',email:'test@example.test',company:'Test',details:{origin:'Pattambi',destination:'Kochi',cargo:'Machine'},consent:true};
 const sender='a'.repeat(64), request=randomUUID();
 async function asRole(role,action,uid='22222222-2222-4222-8222-222222222222') {
  return db.begin(async sql=>{await sql.unsafe(`set local role ${role}`);await sql`select set_config('request.jwt.claim.sub',${uid},true)`;return action(sql);});
 }
 const submit=(id=request,body=payload,hash=sender)=>asRole('service_role',sql=>sql`select public.submit_business_enquiry(${id}::uuid,${sql.json(body)}::jsonb,${hash}) as result`);
 const responses=await Promise.all(Array.from({length:10},()=>submit()));
 assert.equal(new Set(responses.map(r=>r[0].result.reference)).size,1,'concurrent retry must return the same reference');
 assert.match(responses[0][0].result.reference,/^KN-[0-9A-F]{20}$/);
 assert.equal(Number((await db`select count(*) from business_enquiries`)[0].count),1);
 await assert.rejects(()=>submit(request,{...payload,name:'Changed payload'}),e=>e.message==='request_conflict');
 await assert.rejects(()=>asRole('anon',sql=>sql`select * from business_enquiries`),e=>e.code==='42501');
 assert.equal((await asRole('authenticated',sql=>sql`select * from business_enquiries`)).length,0,'non-admin cannot read customer data');
 assert.equal((await asRole('authenticated',sql=>sql`update business_enquiries set status='closed' returning id`)).length,0,'non-admin cannot update customer data');
 await assert.rejects(()=>asRole('authenticated',sql=>sql`select * from business_enquiry_requests`),e=>e.code==='42501');
 await assert.rejects(()=>asRole('authenticated',sql=>sql`select public.submit_business_enquiry(${randomUUID()}::uuid,${sql.json(payload)},${sender})`),e=>e.code==='42501');
 const admin='11111111-1111-4111-8111-111111111111';
 const rows=await asRole('authenticated',sql=>sql`select * from business_enquiries`,admin);assert.equal(rows.length,1);
 await asRole('authenticated',sql=>sql`update business_enquiries set status='reviewing' where id=${rows[0].id}`,admin);
 const audit=await asRole('authenticated',sql=>sql`select * from business_enquiry_history`,admin);assert.equal(audit.length,1);assert.equal(audit[0].actor_id,admin);assert.equal(audit[0].old_status,'new');assert.equal(audit[0].new_status,'reviewing');
 await assert.rejects(()=>asRole('authenticated',sql=>sql`update business_enquiries set name='Edited'`,admin),e=>e.code==='42501');
 await assert.rejects(()=>asRole('authenticated',sql=>sql`delete from business_enquiries`,admin),e=>e.code==='42501');
 const attempts=await Promise.allSettled(Array.from({length:10},()=>submit(randomUUID(),payload,'b'.repeat(64))));
 assert.equal(attempts.filter(r=>r.status==='fulfilled').length,5,'atomic limit allows exactly five submissions');
 for(const r of attempts.filter(r=>r.status==='rejected'))assert.equal(r.reason.message,'rate_limit');
 console.log('Passed migration, private reads, denied client writes/RPC, admin status audit, concurrent idempotency, conflict and atomic five-per-hour rate-limit checks in isolated PostgreSQL.');
} finally {if(db)await db.end();await root.unsafe(`drop database if exists ${name} with (force)`);await root.end();}
