-- Stage 1. Apply with the new intake functions; old anonymous table writes are closed.
-- Existing KN records are preserved. No alerts are sent for historical backfills.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;
create table public.workspaces (
 id uuid primary key default gen_random_uuid(), slug text not null unique,
 name text not null, public_origin text not null unique, active boolean not null default true,
 created_at timestamptz not null default now()
);
insert into public.workspaces(slug,name,public_origin) values ('kn-traders','KN TRADERS','https://kntraders.com');
create table public.workspace_memberships (
 workspace_id uuid not null references public.workspaces(id),
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null check(role in ('owner','admin','staff')), primary key(workspace_id,user_id)
);
create index workspace_memberships_user_idx on public.workspace_memberships(user_id,workspace_id);
insert into public.workspace_memberships(workspace_id,user_id,role)
 select w.id,r.user_id,'owner' from public.workspaces w cross join public.user_roles r where w.slug='kn-traders' and r.role='admin';
create function private.workspace_member(p_workspace uuid) returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists(select 1 from public.workspace_memberships m join public.workspaces w on w.id=m.workspace_id where m.workspace_id=p_workspace and m.user_id=auth.uid() and w.active)
$$;
revoke all on function private.workspace_member(uuid) from public,anon;
grant execute on function private.workspace_member(uuid) to authenticated,service_role;
alter table public.workspaces enable row level security;
alter table public.workspace_memberships enable row level security;
grant select on public.workspaces,public.workspace_memberships to authenticated;
grant all on public.workspaces,public.workspace_memberships to service_role;
create policy workspace_read on public.workspaces for select to authenticated using(private.workspace_member(id));
create policy membership_read on public.workspace_memberships for select to authenticated using(private.workspace_member(workspace_id));
-- Backfill only into KN TRADERS. Future tenants never inherit a default workspace.
alter table public.bookings add column workspace_id uuid references public.workspaces(id);
alter table public.business_enquiries add column workspace_id uuid references public.workspaces(id);
alter table public.business_enquiry_history add column workspace_id uuid references public.workspaces(id);
alter table public.admin_push_subscriptions add column workspace_id uuid references public.workspaces(id);
update public.bookings set workspace_id=(select id from public.workspaces where slug='kn-traders');
update public.business_enquiries set workspace_id=(select id from public.workspaces where slug='kn-traders');
update public.business_enquiry_history h set workspace_id=e.workspace_id from public.business_enquiries e where h.enquiry_id=e.id;
update public.admin_push_subscriptions set workspace_id=(select id from public.workspaces where slug='kn-traders');
alter table public.bookings alter column workspace_id set not null;
alter table public.business_enquiries alter column workspace_id set not null;
alter table public.business_enquiry_history alter column workspace_id set not null;
alter table public.admin_push_subscriptions alter column workspace_id set not null;
alter table public.bookings add unique(workspace_id,id);
alter table public.business_enquiries add unique(workspace_id,id);
alter table public.business_enquiry_history add foreign key(workspace_id,enquiry_id) references public.business_enquiries(workspace_id,id);
alter table public.admin_push_subscriptions drop constraint admin_push_subscriptions_device_token_key;
alter table public.admin_push_subscriptions add unique(workspace_id,user_id,device_token);
alter table public.admin_push_subscriptions add column verified_at timestamptz;
alter table public.admin_push_subscriptions add column token_version uuid not null default gen_random_uuid();
-- Remove ALL legacy OR policies, including global-admin policies and public INSERT.
do $$ declare p record; begin
 for p in select schemaname,tablename,policyname from pg_policies where schemaname='public' and tablename in ('bookings','business_enquiries','business_enquiry_history','admin_push_subscriptions') loop
 execute format('drop policy %I on %I.%I',p.policyname,p.schemaname,p.tablename);
 end loop;
end $$;
revoke all on public.bookings,public.business_enquiries,public.business_enquiry_history from anon,authenticated;
grant select on public.bookings,public.business_enquiries,public.business_enquiry_history to authenticated;
grant all on public.bookings,public.business_enquiries,public.business_enquiry_history to service_role;
create policy booking_member_read on public.bookings for select to authenticated using(private.workspace_member(workspace_id));
create policy business_member_read on public.business_enquiries for select to authenticated using(private.workspace_member(workspace_id));
create policy business_history_member_read on public.business_enquiry_history for select to authenticated using(private.workspace_member(workspace_id));
create policy push_owner on public.admin_push_subscriptions for select to authenticated using(user_id=(select auth.uid()) and private.workspace_member(workspace_id));
create policy push_insert on public.admin_push_subscriptions for insert to authenticated with check(user_id=(select auth.uid()) and private.workspace_member(workspace_id) and verified_at is null);
create policy push_update on public.admin_push_subscriptions for update to authenticated using(user_id=(select auth.uid()) and private.workspace_member(workspace_id)) with check(user_id=(select auth.uid()) and private.workspace_member(workspace_id));
-- Clients can update device registration fields, but cannot self-verify a handset.
revoke update on public.admin_push_subscriptions from authenticated;
grant update(device_token,platform,is_active,last_seen_at) on public.admin_push_subscriptions to authenticated;
create table public.service_requests (
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null references public.workspaces(id),
 reference text not null unique default ('KN-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,20))),
 service text not null check(service in ('CONTACT','SCRAP_QUOTE','PICKUP','BULK','LOGISTICS','PROPERTY','INTERNATIONAL')),
 status text not null default 'received' check(status in ('received','reviewing','quoted','scheduled','in_progress','completed','cancelled')),
 name text not null,phone text not null,email text not null default '',language text not null default 'en' check(language in ('en','ml','hi')),
 details jsonb not null check(jsonb_typeof(details)='object' and octet_length(details::text)<=20000),
 booking_id uuid,business_enquiry_id uuid,assigned_to uuid,follow_up_at timestamptz,
 consent_at timestamptz not null default now(),consent_version text not null default 'service-request-v1',
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 unique(workspace_id,id),unique(booking_id),unique(business_enquiry_id),
 check(num_nonnulls(booking_id,business_enquiry_id)=1),
 foreign key(workspace_id,booking_id) references public.bookings(workspace_id,id),
 foreign key(workspace_id,business_enquiry_id) references public.business_enquiries(workspace_id,id),
 foreign key(workspace_id,assigned_to) references public.workspace_memberships(workspace_id,user_id) on delete set null (assigned_to)
);
create index service_request_queue_idx on public.service_requests(workspace_id,status,created_at desc);
create index service_request_assignee_idx on public.service_requests(workspace_id,assigned_to) where assigned_to is not null;
create index service_request_followup_idx on public.service_requests(workspace_id,follow_up_at) where follow_up_at is not null;
create table private.request_keys (
 workspace_id uuid not null references public.workspaces(id),request_key uuid not null,
 request_id uuid not null references public.service_requests(id),payload jsonb not null,
 secret_hash text not null check(secret_hash ~ '^[a-f0-9]{64}$'),sender_hash text not null check(sender_hash ~ '^[a-f0-9]{64}$'),
 created_at timestamptz not null default now(),primary key(workspace_id,request_key)
);
create index request_sender_limit_idx on private.request_keys(workspace_id,sender_hash,created_at);
create table public.request_history (
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null,request_id uuid not null,
 event text not null,public_message text not null default '',internal_note text not null default '',actor_id uuid references auth.users(id),created_at timestamptz not null default now(),
 foreign key(workspace_id,request_id) references public.service_requests(workspace_id,id)
);
create index request_history_idx on public.request_history(workspace_id,request_id,created_at);
create table public.request_quotes (
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null,request_id uuid not null,
 revision integer not null,amount numeric(14,2) not null check(amount>=0 and amount::text not in ('NaN','Infinity','-Infinity')),currency text not null check(currency ~ '^[A-Z]{3}$'),text text not null check(char_length(text) between 1 and 4000),
 status text not null check(status in ('draft','issued')),actor_id uuid references auth.users(id),created_at timestamptz not null default now(),
 foreign key(workspace_id,request_id) references public.service_requests(workspace_id,id),unique(request_id,revision)
);
create table public.alert_jobs (
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null,request_id uuid not null,
 state text not null default 'pending' check(state in ('pending','processing','delivered','retry','dead','acknowledged')),
 attempts integer not null default 0,next_attempt_at timestamptz not null default now(),last_error text,
 lease_token uuid,locked_until timestamptz,acknowledged_at timestamptz,acknowledged_by uuid references auth.users(id),created_at timestamptz not null default now(),
 foreign key(workspace_id,request_id) references public.service_requests(workspace_id,id),unique(workspace_id,request_id),unique(workspace_id,id)
);
create index alert_claim_idx on public.alert_jobs(next_attempt_at) where state in ('pending','retry','delivered','processing');
create table public.alert_attempts (
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null,job_id uuid not null,
 attempt integer not null,accepted boolean not null,error text,created_at timestamptz not null default now(),
 foreign key(workspace_id,job_id) references public.alert_jobs(workspace_id,id)
);
create table public.admin_push_tests (
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null references public.workspaces(id),subscription_id uuid not null references public.admin_push_subscriptions(id),token_version uuid not null,device_token_hash text not null,
 user_id uuid not null references auth.users(id),challenge_hash text not null check(challenge_hash ~ '^[a-f0-9]{64}$'),created_at timestamptz not null default now(),accepted_at timestamptz,acknowledged_at timestamptz
);
-- Publicly exposed tables: read is membership scoped, mutations use audited RPCs.
do $$ declare t text; begin
 foreach t in array array['service_requests','request_history','request_quotes','alert_jobs','alert_attempts'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from anon,authenticated',t);
 execute format('grant select on public.%I to authenticated',t);
 execute format('grant all on public.%I to service_role',t);
 execute format('create policy member_read on public.%I for select to authenticated using(private.workspace_member(workspace_id))',t);
 end loop;
end $$;
alter table private.request_keys enable row level security;
revoke all on private.request_keys from public,anon,authenticated;
alter table public.admin_push_tests enable row level security;
revoke all on public.admin_push_tests from public,anon,authenticated;
grant select on public.admin_push_tests to authenticated;
grant all on public.admin_push_tests to service_role;
create policy own_test_read on public.admin_push_tests for select to authenticated using(user_id=(select auth.uid()) and private.workspace_member(workspace_id));
-- Fix legacy history trigger for scoped records. New workflow appends its own history.
create or replace function public.record_business_enquiry_status() returns trigger language plpgsql security definer set search_path='' as $$ begin
 new.updated_at:=now();
 if new.status is distinct from old.status then insert into public.business_enquiry_history(workspace_id,enquiry_id,actor_id,old_status,new_status) values(old.workspace_id,old.id,auth.uid(),old.status,new.status); end if;
 return new;
end $$;
-- Retire non-durable trigger notifications and the old intake bypass.
drop trigger if exists on_booking_created on public.bookings;
revoke execute on function public.submit_business_enquiry(uuid,jsonb,text) from service_role;
-- Service role only: Edge verifies CAPTCHA, origin, bounded/validated input first.
create function public.submit_service_request(p_origin text,p_request_key uuid,p_payload jsonb,p_secret_hash text,p_sender_hash text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare w uuid; previous private.request_keys; r public.service_requests; bid uuid; eid uuid; ref text; s text:=p_payload->>'service'; d jsonb:=p_payload->'details'; items jsonb:='[]'::jsonb;item jsonb;rate_row record;quantity numeric;priced boolean;total numeric:=null;
begin
 select id into w from public.workspaces where public_origin=p_origin and active;
 if w is null or s not in ('CONTACT','SCRAP_QUOTE','PICKUP','BULK','LOGISTICS','PROPERTY','INTERNATIONAL') or p_payload->>'consent' is distinct from 'true' or p_secret_hash !~ '^[a-f0-9]{64}$' or p_sender_hash !~ '^[a-f0-9]{64}$' or jsonb_typeof(d) is distinct from 'object' then raise exception 'invalid_input'; end if;
 perform pg_advisory_xact_lock(hashtextextended(w::text||p_request_key::text,0));
 select * into previous from private.request_keys where workspace_id=w and request_key=p_request_key;
 if found then
  if previous.payload is distinct from p_payload or previous.secret_hash is distinct from p_secret_hash then raise exception 'request_conflict'; end if;
  select * into r from public.service_requests where id=previous.request_id;
  return jsonb_build_object('stored',true,'reference',r.reference,'requestId',p_request_key,'createdAt',r.created_at,'replayed',true);
 end if;
 if s='PICKUP' and not coalesce((select (features->>'bookingsOpen')::boolean from public.site_settings where id=1),false) then raise exception 'booking_closed';end if;
 perform pg_advisory_xact_lock(hashtextextended(w::text||p_sender_hash,1));
 if (select count(*) from private.request_keys where workspace_id=w and sender_hash=p_sender_hash and created_at>now()-interval '1 hour')>=5 then raise exception 'rate_limit'; end if;

 -- Resolve actual grade records in the same transaction, only on the first save.
 -- Retry identity compares original customer input, never a newly calculated rate.
 if s in ('PICKUP','SCRAP_QUOTE','BULK') and nullif(d->>'catalogItems','') is not null then
  for item in select value from jsonb_array_elements((d->>'catalogItems')::jsonb) loop
   select * into rate_row from public.live_scrap_rates where id=(item->>'rateId')::uuid and is_active;
   if not found then raise exception 'invalid_material';end if;
   quantity:=(item->>'quantity')::numeric;
   if quantity<=0 or quantity>1000000 or quantity::text in ('NaN','Infinity','-Infinity') or (rate_row.unit='piece' and quantity<>trunc(quantity)) or (rate_row.unit='kg' and quantity<>round(quantity,3)) then raise exception 'invalid_quantity';end if;
   priced:=rate_row.rate>0 and rate_row.rate::text not in ('NaN','Infinity','-Infinity') and rate_row.updated_at<=now() and coalesce(rate_row.valid_until,rate_row.updated_at+interval '24 hours')>now();
   items:=items||jsonb_build_array(jsonb_build_object('rate_id',rate_row.id,'material',rate_row.material,'grade',rate_row.grade,'category',rate_row.category,'unit',rate_row.unit,'quantity',quantity,'weight',quantity,'rate',case when priced then rate_row.rate else null end,'estimatedValue',case when priced then round(rate_row.rate*quantity,2) else 0 end,'quote_required',not priced));
   if priced then total:=coalesce(total,0)+round(rate_row.rate*quantity,2);end if;
  end loop;
  d:=d||jsonb_build_object('scrap_items',items);
 end if;
 ref:='KN-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,20));
 if s in ('PICKUP','SCRAP_QUOTE','BULK') then
  insert into public.bookings(workspace_id,name,email,phone,address,pincode,preferred_date,preferred_time,scrap_items,notes,status,photo_urls,total_estimate,pickup_fee)
  values(w,p_payload->>'name',nullif(p_payload->>'email',''),p_payload->>'phone',coalesce(d->>'location',''),nullif(d->>'pincode',''),coalesce(nullif(d->>'date','')::date,(now() at time zone 'Asia/Kolkata')::date),'Flexible; confirm before pickup',coalesce(d->'scrap_items','[]'::jsonb),d->>'requirement','pending',coalesce(d->'photo_urls','[]'::jsonb),total,null) returning id into bid;
 else
  insert into public.business_enquiries(workspace_id,reference,request_id,division,name,phone,email,company,details)
  values(w,ref,gen_random_uuid(),case s when 'PROPERTY' then 'REAL_ESTATE' when 'LOGISTICS' then 'LOGISTICS' when 'INTERNATIONAL' then 'INTERNATIONAL' else 'CORPORATE' end,p_payload->>'name',p_payload->>'phone',coalesce(p_payload->>'email',''),coalesce(d->>'company',''),d) returning id into eid;
 end if;
 insert into public.service_requests(workspace_id,reference,service,name,phone,email,language,details,booking_id,business_enquiry_id)
 values(w,ref,s,p_payload->>'name',p_payload->>'phone',coalesce(p_payload->>'email',''),p_payload->>'language',d,bid,eid) returning * into r;
 insert into private.request_keys(workspace_id,request_key,request_id,payload,secret_hash,sender_hash) values(w,p_request_key,r.id,p_payload,p_secret_hash,p_sender_hash);
 insert into public.request_history(workspace_id,request_id,event) values(w,r.id,'received');
 insert into public.alert_jobs(workspace_id,request_id) values(w,r.id);
 return jsonb_build_object('stored',true,'reference',r.reference,'requestId',p_request_key,'createdAt',r.created_at,'replayed',false);
end $$;
revoke all on function public.submit_service_request(text,uuid,jsonb,text,text) from public,anon,authenticated;
grant usage on schema private to service_role;
grant all on private.request_keys to service_role;
grant execute on function public.submit_service_request(text,uuid,jsonb,text,text) to service_role;
create function public.track_service_request(p_origin text,p_reference text,p_secret_hash text) returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('reference',r.reference,'service',r.service,'status',r.status,'createdAt',r.created_at,'updatedAt',r.updated_at,
 'history',coalesce((select jsonb_agg(jsonb_build_object('event',h.event,'public_message',h.public_message,'created_at',h.created_at) order by h.created_at) from public.request_history h where h.workspace_id=r.workspace_id and h.request_id=r.id and (h.event<>'internal_note' or h.public_message<>'')),'[]'::jsonb),
 'quotes',coalesce((select jsonb_agg(jsonb_build_object('revision',q.revision,'amount',q.amount,'currency',q.currency,'text',q.text,'created_at',q.created_at) order by q.revision) from public.request_quotes q where q.workspace_id=r.workspace_id and q.request_id=r.id and q.status='issued'),'[]'::jsonb))
 from public.service_requests r join private.request_keys k on k.request_id=r.id and k.workspace_id=r.workspace_id join public.workspaces w on w.id=r.workspace_id
 where w.active and w.public_origin=p_origin and r.reference=p_reference and k.secret_hash=p_secret_hash
$$;
revoke all on function public.track_service_request(text,text,text) from public,anon,authenticated;
grant execute on function public.track_service_request(text,text,text) to service_role;
-- Staff wrappers invoke private definer implementations with current auth.uid().
create function private.staff_update_request(p_workspace uuid,p_request uuid,p_status text,p_assigned uuid,p_followup timestamptz,p_public_message text,p_internal_note text) returns void language plpgsql security definer set search_path='' as $$
declare r public.service_requests;
begin
 if not private.workspace_member(p_workspace) then raise exception 'forbidden'; end if;
 if p_status not in ('received','reviewing','quoted','scheduled','in_progress','completed','cancelled') or length(coalesce(p_public_message,''))>2000 or length(coalesce(p_internal_note,''))>4000 then raise exception 'invalid_input'; end if;
 select * into r from public.service_requests where workspace_id=p_workspace and id=p_request for update;
 if not found then raise exception 'not_found'; end if;
 update public.service_requests set status=p_status,assigned_to=p_assigned,follow_up_at=p_followup,updated_at=now() where id=r.id;
 if r.booking_id is not null then update public.bookings set status=case p_status when 'completed' then 'completed' when 'cancelled' then 'cancelled' when 'scheduled' then 'confirmed' when 'in_progress' then 'confirmed' else 'pending' end where workspace_id=p_workspace and id=r.booking_id; end if;
 if r.business_enquiry_id is not null then update public.business_enquiries set status=case when p_status in ('completed','cancelled') then 'closed' when p_status='received' then 'new' else 'reviewing' end where workspace_id=p_workspace and id=r.business_enquiry_id; end if;
 insert into public.request_history(workspace_id,request_id,event,public_message,internal_note,actor_id) values(p_workspace,r.id,p_status,coalesce(p_public_message,''),coalesce(p_internal_note,''),auth.uid());
end $$;
create function public.staff_update_request(p_workspace uuid,p_request uuid,p_status text,p_assigned uuid,p_followup timestamptz,p_public_message text,p_internal_note text) returns void language sql security invoker set search_path='' as $$ select private.staff_update_request(p_workspace,p_request,p_status,p_assigned,p_followup,p_public_message,p_internal_note) $$;
create function private.staff_issue_quote(p_workspace uuid,p_request uuid,p_amount numeric,p_currency text,p_text text) returns integer language plpgsql security definer set search_path='' as $$
declare v integer;
begin
 if not private.workspace_member(p_workspace) then raise exception 'forbidden'; end if;
 perform 1 from public.service_requests where workspace_id=p_workspace and id=p_request for update;
 if not found then raise exception 'not_found'; end if;
 select coalesce(max(revision),0)+1 into v from public.request_quotes where workspace_id=p_workspace and request_id=p_request;
 insert into public.request_quotes(workspace_id,request_id,revision,amount,currency,text,status,actor_id) values(p_workspace,p_request,v,p_amount,p_currency,p_text,'issued',auth.uid());
 update public.service_requests set status='quoted',updated_at=now() where id=p_request;
 insert into public.request_history(workspace_id,request_id,event,actor_id) values(p_workspace,p_request,'quoted',auth.uid());
 return v;
end $$;
create function public.staff_issue_quote(p_workspace uuid,p_request uuid,p_amount numeric,p_currency text,p_text text) returns integer language sql security invoker set search_path='' as $$ select private.staff_issue_quote(p_workspace,p_request,p_amount,p_currency,p_text) $$;
create function private.staff_ack_alert(p_workspace uuid,p_job uuid) returns void language plpgsql security definer set search_path='' as $$ begin
 if not private.workspace_member(p_workspace) then raise exception 'forbidden'; end if;
 update public.alert_jobs set state='acknowledged',acknowledged_at=now(),acknowledged_by=auth.uid(),lease_token=null,locked_until=null where workspace_id=p_workspace and id=p_job;
 if not found then raise exception 'not_found'; end if;
end $$;
create function public.staff_ack_alert(p_workspace uuid,p_job uuid) returns void language sql security invoker set search_path='' as $$ select private.staff_ack_alert(p_workspace,p_job) $$;
revoke all on function private.staff_update_request(uuid,uuid,text,uuid,timestamptz,text,text),private.staff_issue_quote(uuid,uuid,numeric,text,text),private.staff_ack_alert(uuid,uuid),public.staff_update_request(uuid,uuid,text,uuid,timestamptz,text,text),public.staff_issue_quote(uuid,uuid,numeric,text,text),public.staff_ack_alert(uuid,uuid) from public,anon;
grant execute on function private.staff_update_request(uuid,uuid,text,uuid,timestamptz,text,text),private.staff_issue_quote(uuid,uuid,numeric,text,text),private.staff_ack_alert(uuid,uuid),public.staff_update_request(uuid,uuid,text,uuid,timestamptz,text,text),public.staff_issue_quote(uuid,uuid,numeric,text,text),public.staff_ack_alert(uuid,uuid) to authenticated;
create function public.claim_alert_jobs(p_limit integer default 10) returns setof public.alert_jobs language plpgsql security invoker set search_path='' as $$ begin
 -- Recover expired leases; each worker gets a new token. No request is lost on crashes.
 return query with candidates as (
 select id from public.alert_jobs where exists(select 1 from public.workspaces w where w.id=workspace_id and w.active) and state in ('pending','retry','delivered','processing') and next_attempt_at<=now() and (locked_until is null or locked_until<now()) and attempts<3 order by next_attempt_at for update skip locked limit least(greatest(p_limit,1),50)
 ) update public.alert_jobs j set state='processing',attempts=attempts+1,lease_token=gen_random_uuid(),locked_until=now()+interval '2 minutes' from candidates c where j.id=c.id returning j.*;
 update public.alert_jobs set state='dead',last_error=coalesce(last_error,'No staff acknowledgement after three attempts') where attempts>=3 and state in ('pending','retry','delivered','processing') and (locked_until is null or locked_until<now()) and next_attempt_at<=now();
end $$;
create function public.complete_alert_job(p_job uuid,p_lease uuid,p_accepted boolean,p_error text) returns void language plpgsql security invoker set search_path='' as $$
declare j public.alert_jobs;
begin
 select * into j from public.alert_jobs where id=p_job and lease_token=p_lease and state='processing' for update;
 if not found then return; end if;
 insert into public.alert_attempts(workspace_id,job_id,attempt,accepted,error) values(j.workspace_id,j.id,j.attempts,p_accepted,left(p_error,500));
 update public.alert_jobs set state=case when p_accepted then 'delivered' when j.attempts>=3 then 'dead' else 'retry' end,last_error=case when j.attempts>=3 then coalesce(left(p_error,500),'No staff acknowledgement after three attempts') else left(p_error,500) end,next_attempt_at=now()+interval '5 minutes',lease_token=null,locked_until=null where id=j.id;
end $$;
revoke all on function public.claim_alert_jobs(integer),public.complete_alert_job(uuid,uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.claim_alert_jobs(integer),public.complete_alert_job(uuid,uuid,boolean,text) to service_role;
-- Historical queues: preserved without notifications or new customer tracking secrets.
insert into public.service_requests(workspace_id,reference,service,status,name,phone,email,details,booking_id,created_at,updated_at)
 select workspace_id,'KN-'||upper(substr(replace(id::text,'-',''),1,20)),'PICKUP',case status when 'completed' then 'completed' when 'cancelled' then 'cancelled' when 'confirmed' then 'scheduled' else 'received' end,name,phone,coalesce(email,''),jsonb_build_object('location',address,'requirement',coalesce(notes,''),'scrap_items',scrap_items,'preferred_date',preferred_date,'preferred_time',preferred_time,'pincode',pincode,'city',city,'state',state,'photo_urls',photo_urls,'legacy',true),id,created_at,created_at from public.bookings;
insert into public.service_requests(workspace_id,reference,service,status,name,phone,email,details,business_enquiry_id,created_at,updated_at)
 select workspace_id,reference,case division when 'LOGISTICS' then 'LOGISTICS' when 'REAL_ESTATE' then 'PROPERTY' when 'INTERNATIONAL' then 'INTERNATIONAL' else 'CONTACT' end,case status when 'closed' then 'completed' when 'new' then 'received' else 'reviewing' end,name,phone,email,details,id,created_at,updated_at from public.business_enquiries;
-- RLS also guards future realtime subscriptions.
do $$ begin
 if exists(select 1 from pg_publication where pubname='supabase_realtime') then alter publication supabase_realtime add table public.service_requests,public.alert_jobs; end if;
end $$;

create table public.alert_deliveries (
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null,job_id uuid not null,
 subscription_id uuid not null references public.admin_push_subscriptions(id),attempt integer not null,
 accepted boolean not null,error text,created_at timestamptz not null default now(),
 foreign key(workspace_id,job_id) references public.alert_jobs(workspace_id,id)
);
alter table public.alert_deliveries enable row level security;
revoke all on public.alert_deliveries from public,anon,authenticated;
grant select on public.alert_deliveries to authenticated;
grant all on public.alert_deliveries to service_role;
create policy member_read on public.alert_deliveries for select to authenticated using(private.workspace_member(workspace_id));
create function public.begin_push_test(p_workspace uuid,p_subscription uuid,p_user uuid,p_challenge_hash text,p_token_hash text) returns uuid language plpgsql security invoker set search_path='' as $$
declare result uuid;v_version uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,2));
 select s.token_version into v_version from public.admin_push_subscriptions s join public.workspace_memberships m on m.workspace_id=s.workspace_id and m.user_id=s.user_id join public.workspaces w on w.id=s.workspace_id where s.id=p_subscription and s.workspace_id=p_workspace and s.user_id=p_user and s.is_active and w.active and encode(sha256(convert_to(s.device_token,'UTF8')),'hex')=p_token_hash for update of s;
 if not found then raise exception 'forbidden';end if;
 if (select count(*) from public.admin_push_tests where user_id=p_user and created_at>now()-interval '10 minutes')>=3 then raise exception 'rate_limit'; end if;
 insert into public.admin_push_tests(workspace_id,subscription_id,user_id,challenge_hash,token_version,device_token_hash) values(p_workspace,p_subscription,p_user,p_challenge_hash,v_version,p_token_hash) returning id into result;return result;
end $$;
create function public.ack_push_test(p_workspace uuid,p_subscription uuid,p_user uuid,p_test uuid,p_challenge_hash text) returns void language plpgsql security invoker set search_path='' as $$
declare v_version uuid;v_hash text;
begin
 select s.token_version,encode(sha256(convert_to(s.device_token,'UTF8')),'hex') into v_version,v_hash from public.admin_push_subscriptions s join public.workspaces w on w.id=s.workspace_id where s.id=p_subscription and s.workspace_id=p_workspace and s.user_id=p_user and s.is_active and w.active for update of s;
 if not found then raise exception 'inactive_device';end if;
 update public.admin_push_tests set acknowledged_at=now() where id=p_test and workspace_id=p_workspace and subscription_id=p_subscription and user_id=p_user and token_version=v_version and device_token_hash=v_hash and acknowledged_at is null and challenge_hash=p_challenge_hash and accepted_at is not null and created_at>now()-interval '15 minutes' and exists(select 1 from public.workspace_memberships where workspace_id=p_workspace and user_id=p_user);
 if not found then raise exception 'invalid_test'; end if;
 update public.admin_push_subscriptions set verified_at=now() where id=p_subscription and workspace_id=p_workspace and user_id=p_user and is_active;
 if not found then raise exception 'inactive_device'; end if;
end $$;
revoke all on function public.begin_push_test(uuid,uuid,uuid,text,text),public.ack_push_test(uuid,uuid,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.begin_push_test(uuid,uuid,uuid,text,text),public.ack_push_test(uuid,uuid,uuid,uuid,text) to service_role;

-- A replacement token/workspace/user must pass its own delivery test.
create function private.reset_push_verification() returns trigger language plpgsql security invoker set search_path='' as $$begin
 if new.device_token is distinct from old.device_token or new.workspace_id is distinct from old.workspace_id or new.user_id is distinct from old.user_id or new.is_active is distinct from old.is_active then new.verified_at:=null;new.token_version:=gen_random_uuid();end if;
 return new;
end $$;
revoke all on function private.reset_push_verification() from public,anon,authenticated;
create trigger push_token_verification before update on public.admin_push_subscriptions for each row execute function private.reset_push_verification();

-- Reject cross-tenant foreign references even in privileged integration code.
alter table public.admin_push_subscriptions add unique(workspace_id,id);
alter table public.admin_push_tests add foreign key(workspace_id,subscription_id) references public.admin_push_subscriptions(workspace_id,id);
alter table public.alert_deliveries add foreign key(workspace_id,subscription_id) references public.admin_push_subscriptions(workspace_id,id);
alter table private.request_keys add foreign key(workspace_id,request_id) references public.service_requests(workspace_id,id);

revoke all on function public.record_business_enquiry_status() from public,anon,authenticated;
