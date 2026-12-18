/** Real PostgreSQL integration tests. Uses an isolated disposable Docker database, never production. */
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {randomUUID,createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const container=`kn-saas-${Date.now()}`, docker=process.env.DOCKER_HOST||'unix:///var/run/docker.sock';
function command(args,input=''){return new Promise((resolve,reject)=>{const child=spawn('docker',['--host',docker,...args],{stdio:['pipe','pipe','pipe']});let out='',err='';child.stdout.on('data',chunk=>out+=chunk);child.stderr.on('data',chunk=>err+=chunk);child.on('close',code=>code===0?resolve(out.trim()):reject(new Error(err||out)));child.stdin.end(input);});}
const sql=(query)=>command(['exec','-i',container,'psql','-qAt','-U','postgres','-v','ON_ERROR_STOP=1'],query);
const quote=value=>`'${String(value).replaceAll("'","''")}'`;
const json=value=>`${quote(JSON.stringify(value))}::jsonb`;
const hash=value=>createHash('sha256').update(value).digest('hex');
const as=(role,query,user)=>sql(`set role ${role};${user?`set request.jwt.claim.sub=${quote(user)};`:''}${query}`);
const scalar=async query=>(await sql(query)).split('\n').at(-1);
let checks=0;const check=(value,message)=>{assert.ok(value,message);checks++;};
const denies=async promise=>{await assert.rejects(promise);checks++;};
const owner='11111111-1111-4111-8111-111111111111', outsider='22222222-2222-4222-8222-222222222222';
try{
 await command(['run','-d','--name',container,'-e','POSTGRES_PASSWORD=local_test_only','postgres:17-alpine']);
 let ready=false;for(let attempt=0;attempt<30&&!ready;attempt++){try{await command(['exec',container,'pg_isready','-h','127.0.0.1','-U','postgres']);ready=true;}catch{await new Promise(resolve=>setTimeout(resolve,200));}}assert.ok(ready);
 await sql('create publication supabase_realtime');
 await sql(await readFile('supabase/tests/bootstrap.sql','utf8'));
 await sql(await readFile('supabase/migrations/20260731163424_623f3fe1-37ca-4990-82d6-70264a09743b.sql','utf8'));
 await sql("alter table public.live_scrap_rates add column is_active boolean not null default true;update public.live_scrap_rates set updated_at=now()-interval '3 days' where material='Iron'");
 for(const file of ['20261114135033_service_workspaces.sql','20261114140035_grade_rate_publications.sql','20261114140345_private_request_attachments.sql','20261115190313_reference_tracking_otp.sql'])await sql(await readFile(`supabase/migrations/${file}`,'utf8'));
 check(await scalar('select count(*) from public.service_requests')==='1','Historical booking preserved');check(await scalar('select count(*) from public.alert_jobs')==='0','Backfill creates no alerts');
 const workspace=await scalar("select id from public.workspaces where slug='kn-traders'");
 const other=await scalar("insert into public.workspaces(slug,name,public_origin) values('other','Other business','https://other.example') returning id");
 await sql(`insert into public.workspace_memberships values(${quote(other)},${quote(outsider)},'owner')`);
 const results=[];
 const details={requirement:'Integration fixture, not a live customer.',location:'Test site',material:'Test metal',inventory:'Steel inventory fixture',grades:'Mixed grades',siteAccess:'Gate access',quantity:'2 tonnes',origin:'Origin test',destination:'Destination test',country:'Test country',purpose:'BUY'};
 for(const service of ['CONTACT','SCRAP_QUOTE','PICKUP','BULK','LOGISTICS','PROPERTY','INTERNATIONAL']){
  const id=randomUUID(),secret=hash(id),sender=hash(service),payload={service,language:'en',name:'Test customer',phone:'0000000000',email:'',consent:true,details};
  const query=`select public.submit_service_request('https://kntraders.com',${quote(id)},${json(payload)},${quote(hash(secret))},${quote(sender)})`;
  const first=JSON.parse(await as('service_role',query)),retry=JSON.parse(await as('service_role',query));
  check(first.stored&&first.reference===retry.reference&&retry.replayed,`${service}: one reference on retry`);results.push({service,id,secret,reference:first.reference,query,payload,sender});
 }
 check(await scalar('select count(*) from public.alert_jobs')==='7','Every genuine request has exactly one alert');
 check(await scalar('select count(*) from public.bookings')==='4','Scrap requests retain scrap pipeline');check(await scalar('select count(*) from public.business_enquiries')==='4','Business requests retain separate pipeline');
 const first=results[0];await denies(as('service_role',`select public.submit_service_request('https://kntraders.com',${quote(first.id)},${json({...first.payload,name:'Changed input'})},${quote(hash(first.secret))},${quote(first.sender)})`));
 const concurrent=await Promise.all(Array.from({length:6},()=>as('service_role',first.query)));check(new Set(concurrent.map(result=>JSON.parse(result).reference)).size===1,'Concurrent duplicate requests return one reference');check(await scalar('select count(*) from public.alert_jobs')==='7','Concurrent retries create no extra alert');
 await denies(as('anon','select * from public.service_requests'));await denies(as('anon',first.query));await denies(as('anon',"insert into public.bookings(name,phone,address,preferred_date,preferred_time) values('Bad','0000000000','Bad',current_date,'Bad')"));
 const secondQuery=`select public.submit_service_request('https://other.example',${quote(randomUUID())},${json(first.payload)},${quote(hash('otherSecret'))},${quote(hash('otherSender'))})`;
 const second=JSON.parse(await as('service_role',secondQuery));
 for(const table of ['service_requests','bookings','business_enquiries','request_history','alert_jobs']){check((await as('authenticated',`select count(*) from public.${table} where workspace_id=${quote(other)}`,owner))==='0',`Global KN admin cannot read other workspace ${table}`);check((await as('authenticated',`select count(*) from public.${table} where workspace_id=${quote(workspace)}`,outsider))==='0',`Other workspace cannot read KN ${table}`);}
 await denies(as('authenticated',`insert into public.workspace_memberships values(${quote(workspace)},${quote(outsider)},'owner')`,outsider));
 const requestId=await scalar(`select id from public.service_requests where reference=${quote(first.reference)}`);
 await denies(as('authenticated',`select public.staff_update_request(${quote(workspace)},${quote(requestId)},'completed',null,null,'','')`,outsider));
 await denies(as('authenticated',`select public.staff_update_request(${quote(workspace)},${quote(requestId)},'reviewing',${quote(outsider)},null,'','')`,owner));
 await as('authenticated',`select public.staff_update_request(${quote(workspace)},${quote(requestId)},'reviewing',${quote(owner)},null,'We are reviewing your request.','INTERNAL_SECRET_NOTE')`,owner);
 const revisions=await Promise.all([1,2].map(()=>as('authenticated',`select public.staff_issue_quote(${quote(workspace)},${quote(requestId)},1000,'INR','Test quote subject to inspection')`,owner)));check(new Set(revisions).size===2,'Concurrent quotes issue distinct revisions');
 await denies(as('authenticated',`select public.staff_issue_quote(${quote(workspace)},${quote(requestId)},'NaN','INR','Invalid quote')`,owner));
 const tracked=JSON.parse(await as('service_role',`select public.track_service_request('https://kntraders.com',${quote(first.reference)},${quote(hash(first.secret))})`));
 check(tracked.quotes.length===2&&tracked.status==='quoted','Tracking returns issued quote revisions/status');check(!JSON.stringify(tracked).includes('INTERNAL_SECRET_NOTE')&&!JSON.stringify(tracked).includes('0000000000'),'Tracking excludes internal notes/contact details');
 check((await as('service_role',`select public.track_service_request('https://kntraders.com',${quote(first.reference)},${quote(hash('wrong'))})`))==='','Wrong receipt secret denied');check((await as('service_role',`select public.track_service_request('https://other.example',${quote(first.reference)},${quote(hash(first.secret))})`))==='','Tracking cannot cross workspace origin');
 // Force the last insert to fail: all earlier request/pipeline writes must roll back.
 await sql("create function public.reject_test_alert() returns trigger language plpgsql as $$begin raise exception 'simulated_outbox_failure';end$$;create trigger reject_alert before insert on public.alert_jobs for each row execute function public.reject_test_alert()");
 const before=await scalar('select count(*) from public.service_requests');
 await denies(as('service_role',`select public.submit_service_request('https://kntraders.com',${quote(randomUUID())},${json(first.payload)},${quote(hash('rollback'))},${quote(hash('rollbackSender'))})`));
 check(await scalar('select count(*) from public.service_requests')===before,'Outbox failure rolls back the request');await sql('drop trigger reject_alert on public.alert_jobs');
 const claims=await Promise.all([1,2].map(()=>as('service_role',"select coalesce(json_agg(j),'[]') from public.claim_alert_jobs(3) j")));const batches=claims.map(JSON.parse);check(batches.every(batch=>batch.length===3)&&new Set(batches.flat().map(job=>job.id)).size===6,'Concurrent workers claim disjoint jobs');
 const job=batches.flat().find(item=>item.workspace_id===workspace);
 await as('service_role',`select public.complete_alert_job(${quote(job.id)},${quote(randomUUID())},true,null)`);check(await scalar('select count(*) from public.alert_attempts')==='0','Stale lease cannot complete a job');
 await as('service_role',`select public.complete_alert_job(${quote(job.id)},${quote(job.lease_token)},true,null)`);check(await scalar(`select state from public.alert_jobs where id=${quote(job.id)}`)==='delivered','Accepted push is recorded separately from acknowledgement');
 await as('authenticated',`select public.staff_ack_alert(${quote(workspace)},${quote(job.id)})`,owner);check(await scalar(`select state from public.alert_jobs where id=${quote(job.id)}`)==='acknowledged','Staff acknowledgement stops retries');
 const subscription=await scalar(`insert into public.admin_push_subscriptions(workspace_id,user_id,device_token,verified_at) values(${quote(workspace)},${quote(owner)},'test-token',now()) returning id`);
 await denies(as('authenticated',`update public.admin_push_subscriptions set verified_at=now() where id=${quote(subscription)}`,owner));
 await as('authenticated',`update public.admin_push_subscriptions set device_token='changed-token' where id=${quote(subscription)}`,owner);check(await scalar(`select verified_at is null from public.admin_push_subscriptions where id=${quote(subscription)}`)==='t','Changing token clears delivery verification');
 const challenge=hash('delivered-only-via-push'),testId=JSON.parse(await as('service_role',`select to_json(public.begin_push_test(${quote(workspace)},${quote(subscription)},${quote(owner)},${quote(hash(challenge))},${quote(hash('changed-token'))}))`));
 await sql(`update public.admin_push_tests set accepted_at=now() where id=${quote(testId)}`);
 await denies(as('service_role',`select public.ack_push_test(${quote(workspace)},${quote(subscription)},${quote(owner)},${quote(testId)},${quote(hash('wrong-challenge'))})`));
 await as('service_role',`select public.ack_push_test(${quote(workspace)},${quote(subscription)},${quote(owner)},${quote(testId)},${quote(hash(challenge))})`);check(await scalar(`select verified_at is not null from public.admin_push_subscriptions where id=${quote(subscription)}`)==='t','Only delivered challenge can verify device');

 // A received proof for an older token version cannot verify a replacement, even A -> B -> A.
 const oldProof=JSON.parse(await as('service_role',`select to_json(public.begin_push_test(${quote(workspace)},${quote(subscription)},${quote(owner)},${quote(hash(challenge))},${quote(hash('changed-token'))}))`));
 await sql(`update public.admin_push_tests set accepted_at=now() where id=${quote(oldProof)};update public.admin_push_subscriptions set device_token='replacement-token' where id=${quote(subscription)}`);
 await denies(as('service_role',`select public.ack_push_test(${quote(workspace)},${quote(subscription)},${quote(owner)},${quote(oldProof)},${quote(hash(challenge))})`));
 await sql(`update public.admin_push_subscriptions set device_token='changed-token' where id=${quote(subscription)}`);
 await denies(as('service_role',`select public.ack_push_test(${quote(workspace)},${quote(subscription)},${quote(owner)},${quote(oldProof)},${quote(hash(challenge))})`));
 check(await scalar(`select verified_at is null from public.admin_push_subscriptions where id=${quote(subscription)}`)==='t','Old test cannot verify replaced or recycled tokens');
 // A client key belongs to its workspace, not the legacy global business ledger.
 const sameKeyOther=JSON.parse(await as('service_role',`select public.submit_service_request('https://other.example',${quote(first.id)},${json(first.payload)},${quote(hash('same-key-other-secret'))},${quote(hash('same-key-other-sender'))})`));
 check(sameKeyOther.reference!==first.reference,'The same client UUID can independently submit to another workspace');
 const pickup=results.find(result=>result.service==='PICKUP'),upload=randomUUID();
 const inboxQuery=`select count(*) from public.service_requests where workspace_id=${quote(workspace)} and service='PICKUP' and reference=${quote(pickup.reference)}`;
 check(await as('authenticated',inboxQuery,owner)==='1','KN pickup inbox shows exactly one saved request after a retry');
 check(await as('authenticated',inboxQuery,outsider)==='0','Another workspace cannot see the saved pickup');
 const reserve=`select public.reserve_request_attachment('https://kntraders.com',${quote(pickup.reference)},${quote(hash(pickup.secret))},${quote(upload)},'photo','fixture.png',100,${quote(hash('image'))},'png')`;
 const a=JSON.parse(await as('service_role',reserve)),aRetry=JSON.parse(await as('service_role',reserve));check(a.attachmentId===aRetry.attachmentId,'Attachment retry retains same private object');
 check((await as('authenticated',`select count(*) from public.request_attachments where id=${quote(a.attachmentId)}`,outsider))==='0','Attachments cannot cross workspaces');
 await sql(`update public.request_attachments set status='uploaded' where id=${quote(a.attachmentId)};insert into storage.objects(bucket_id,name) values('request-files',${quote(a.objectPath)})`);
 check((await as('authenticated','select count(*) from storage.objects',outsider))==='0','Storage object denied cross workspace');check((await as('authenticated','select count(*) from storage.objects',owner))==='1','Member can access own private attachment');
 const rateId=await scalar("select id from public.live_scrap_rates where material='Copper'");const originalDate=await scalar(`select updated_at from public.live_scrap_rates where id=${quote(rateId)}`);check(await scalar('select count(*) from public.rate_publications')==='0','No fabricated historical rate publications');
 await sql(`update public.live_scrap_rates set grade='Clean wire',rate=601,valid_until=now()+interval '1 day' where id=${quote(rateId)}`);check(await scalar('select count(*) from public.rate_publications')==='1','A grade/rate publication creates one history event');check(await scalar(`select updated_at from public.live_scrap_rates where id=${quote(rateId)}`)!==originalDate,'An actual approved publication gets a server timestamp');
 const publishedDate=await scalar(`select updated_at from public.live_scrap_rates where id=${quote(rateId)}`);await sql(`update public.live_scrap_rates set description='Description edit',updated_at=now()+interval '1 day' where id=${quote(rateId)}`);check(await scalar(`select updated_at from public.live_scrap_rates where id=${quote(rateId)}`)===publishedDate,'Metadata or timestamp-only edits cannot refresh a rate');check(await scalar('select count(*) from public.rate_publications')==='1','Unrelated edit does not create rate history');

 // Snapshot source prices inside the first intake transaction; stale grades stay quote-only.
 const ironId=await scalar("select id from public.live_scrap_rates where material='Iron'");
 const catalogKey=randomUUID(),catalogSecret=hash('catalog-secret');
 const catalogPayload={...first.payload,service:'PICKUP',details:{...details,catalogItems:JSON.stringify([{rateId,quantity:'10'},{rateId:ironId,quantity:'3'}])}};
 const catalogQuery=`select public.submit_service_request('https://kntraders.com',${quote(catalogKey)},${json(catalogPayload)},${quote(hash(catalogSecret))},${quote(hash('catalog-sender'))})`;
 const catalogResult=JSON.parse(await as('service_role',catalogQuery));
 const booking=JSON.parse(await scalar(`select to_json(b) from public.bookings b join public.service_requests r on r.booking_id=b.id where r.reference=${quote(catalogResult.reference)}`));
 check(booking.scrap_items[0].rate===601&&booking.scrap_items[0].rate_id===rateId&&booking.scrap_items[0].grade==='Clean wire','Intake snapshots selected grade from canonical source');
 check(booking.scrap_items[1].rate===null&&booking.scrap_items[1].quote_required===true,'Stale source price never enters estimate');
 check(Number(booking.total_estimate)===6010,'Canonical quantity/value arithmetic preserved');
 await sql(`update public.live_scrap_rates set rate=602 where id=${quote(rateId)}`);
 const catalogRetry=JSON.parse(await as('service_role',catalogQuery));check(catalogRetry.replayed&&catalogRetry.reference===catalogResult.reference,'Market edits do not change retry identity or saved reference');
 check(await scalar(`select total_estimate from public.bookings where id=${quote(booking.id)}`)==='6010.00'||await scalar(`select total_estimate from public.bookings where id=${quote(booking.id)}`)==='6010','Retry retains first saved estimate');
 // Atomic sender limit cannot be bypassed by concurrent request keys.
 const quotaAttempts=await Promise.allSettled(Array.from({length:6},()=>as('service_role',`select public.submit_service_request('https://kntraders.com',${quote(randomUUID())},${json(first.payload)},${quote(hash('quota-secret'))},${quote(first.sender)})`)));
 check(quotaAttempts.filter(result=>result.status==='fulfilled').length===4,'Concurrent sender quota allows exactly five total requests per hour');
 const retryJob=await scalar(`select id from public.alert_jobs where workspace_id=${quote(workspace)} and state<>'acknowledged' limit 1`);
 await sql(`update public.alert_jobs set state='pending',attempts=0,locked_until=null,lease_token=null,next_attempt_at=now() where id=${quote(retryJob)}`);
 for(let attempt=0;attempt<3;attempt++){
  const claimed=JSON.parse(await as('service_role',"select coalesce(json_agg(j),'[]') from public.claim_alert_jobs(50) j"));const target=claimed.find(job=>job.id===retryJob);assert.ok(target);
  await as('service_role',`select public.complete_alert_job(${quote(retryJob)},${quote(target.lease_token)},false,'no_verified_device')`);
  await sql(`update public.alert_jobs set next_attempt_at=now() where id=${quote(retryJob)}`);
 }
 check(await scalar(`select state from public.alert_jobs where id=${quote(retryJob)}`)==='dead','Missed/unavailable push stops after three attempts and remains in dashboard fallback');
 await sql(`update public.workspaces set active=false where id=${quote(other)};update public.alert_jobs set state='pending',attempts=0,lease_token=null,locked_until=null,next_attempt_at=now() where workspace_id=${quote(other)}`);
 const inactiveClaims=JSON.parse(await as('service_role',"select coalesce(json_agg(j),'[]') from public.claim_alert_jobs(50) j"));check(inactiveClaims.every(job=>job.workspace_id!==other),'Inactive workspaces cannot dispatch new alerts');

 await sql(`update public.site_settings set features='{"bookingsOpen":false,"photoUpload":false}'`);
 await denies(as('service_role',`select public.submit_service_request('https://kntraders.com',${quote(randomUUID())},${json(catalogPayload)},${quote(hash('closed-key'))},${quote(hash('closed-sender'))})`));
 const closedReplay=JSON.parse(await as('service_role',catalogQuery));check(closedReplay.replayed,'Closing bookings blocks new writes, preserves retry receipts');
 await denies(as('service_role',`select public.reserve_request_attachment('https://kntraders.com',${quote(pickup.reference)},${quote(hash(pickup.secret))},${quote(randomUUID())},'photo','another.png',100,${quote(hash('another-image'))},'png')`));
 const inventory=JSON.parse(await as('service_role',`select public.reserve_request_attachment('https://kntraders.com',${quote(pickup.reference)},${quote(hash(pickup.secret))},${quote(randomUUID())},'inventory','inventory.csv',100,${quote(hash('inventory'))},'csv')`));check(!!inventory.attachmentId,'Photo flag does not disable private inventory documents');

 const removedStaff=randomUUID();await sql(`insert into auth.users values(${quote(removedStaff)});insert into public.workspace_memberships values(${quote(workspace)},${quote(removedStaff)},'staff')`);
 await as('authenticated',`select public.staff_update_request(${quote(workspace)},${quote(requestId)},'reviewing',${quote(removedStaff)},null,'','')`,owner);
 await sql(`delete from public.workspace_memberships where workspace_id=${quote(workspace)} and user_id=${quote(removedStaff)}`);
 check(await scalar(`select assigned_to is null from public.service_requests where id=${quote(requestId)}`)==='t','Revoking staff membership safely clears its assignment');
 check((await as('authenticated','select count(*) from public.service_requests',removedStaff))==='0','A revoked member loses access even with an existing JWT');
 console.log(JSON.stringify({passed:checks,services:results.map(result=>result.service),database:'PostgreSQL 17',productionWrites:false},null,2));
} finally {await command(['rm','-f',container]).catch(()=>{});}
