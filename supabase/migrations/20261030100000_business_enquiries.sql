-- Separate business pipeline: never feeds scrap bookings or notifications.
create table public.business_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('KN-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,20))),
  request_id uuid not null unique,
  division text not null check (division in ('LOGISTICS','REAL_ESTATE','CORPORATE','INTERNATIONAL')),
  name text not null check (char_length(name) between 2 and 100),
  phone text not null check (char_length(phone) between 7 and 30),
  email text not null default '' check (char_length(email) <= 254),
  company text not null default '' check (char_length(company) <= 160),
  details jsonb not null check (jsonb_typeof(details) = 'object' and octet_length(details::text) <= 20000),
  consent_at timestamptz not null default now(),
  consent_version text not null default 'business-contact-v1',
  status text not null default 'new' check (status in ('new','reviewing','contacted','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.business_enquiry_requests (
  request_id uuid primary key references public.business_enquiries(request_id) on delete cascade,
  payload jsonb not null,
  sender_hash text not null,
  created_at timestamptz not null default now()
);
create index business_enquiry_sender_idx on public.business_enquiry_requests(sender_hash,created_at);
create index business_enquiry_created_idx on public.business_enquiries(created_at desc);
create table public.business_enquiry_history (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.business_enquiries(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  old_status text not null,
  new_status text not null,
  created_at timestamptz not null default now()
);
alter table public.business_enquiries enable row level security;
alter table public.business_enquiry_requests enable row level security;
alter table public.business_enquiry_history enable row level security;
revoke all on public.business_enquiries, public.business_enquiry_requests, public.business_enquiry_history from anon, authenticated;
grant select on public.business_enquiries, public.business_enquiry_history to authenticated;
grant update (status) on public.business_enquiries to authenticated;
create policy "Admins read business enquiries" on public.business_enquiries for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admins review business enquiries" on public.business_enquiries for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "Admins read business history" on public.business_enquiry_history for select to authenticated using (public.has_role(auth.uid(),'admin'));
-- No client policies on deduplication/rate-limit records. No public insert grants.
create function public.record_business_enquiry_status() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    insert into public.business_enquiry_history(enquiry_id,actor_id,old_status,new_status) values(old.id,auth.uid(),old.status,new.status);
  end if;
  return new;
end;
$$;
revoke all on function public.record_business_enquiry_status() from public,anon,authenticated;
create trigger business_enquiry_status before update on public.business_enquiries for each row execute function public.record_business_enquiry_status();
-- Atomic idempotency and rate limiting; callable only by the verified edge function.
create function public.submit_business_enquiry(p_request_id uuid,p_payload jsonb,p_sender_hash text) returns jsonb language plpgsql security definer set search_path = public as $$
declare previous jsonb; result_ref text;
begin
  if p_payload->>'division' not in ('LOGISTICS','REAL_ESTATE','CORPORATE','INTERNATIONAL') or p_payload->>'consent' is distinct from 'true' or p_sender_hash !~ '^[a-f0-9]{64}$' then raise exception 'invalid_input'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_request_id::text,0));
  select payload into previous from public.business_enquiry_requests where request_id=p_request_id;
  if found then
    if previous is distinct from p_payload then raise exception 'request_conflict'; end if;
    select reference into result_ref from public.business_enquiries where request_id=p_request_id;
    return jsonb_build_object('reference',result_ref);
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_sender_hash,1));
  if (select count(*) from public.business_enquiry_requests where sender_hash=p_sender_hash and created_at>now()-interval '1 hour') >= 5 then raise exception 'rate_limit'; end if;
  insert into public.business_enquiries(request_id,division,name,phone,email,company,details)
    values(p_request_id,p_payload->>'division',p_payload->>'name',p_payload->>'phone',p_payload->>'email',p_payload->>'company',p_payload->'details') returning reference into result_ref;
  insert into public.business_enquiry_requests(request_id,payload,sender_hash) values(p_request_id,p_payload,p_sender_hash);
  return jsonb_build_object('reference',result_ref);
end;
$$;
revoke all on function public.submit_business_enquiry(uuid,jsonb,text) from public,anon,authenticated;
grant execute on function public.submit_business_enquiry(uuid,jsonb,text) to service_role;
