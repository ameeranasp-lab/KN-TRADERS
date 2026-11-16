-- Isolated Postgres harness: Supabase platform roles/auth and the pre-upgrade app schema.
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth; create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth to anon,authenticated,service_role;
grant execute on function auth.uid() to anon,authenticated,service_role;
create function public.set_updated_at() returns trigger language plpgsql as $$begin new.updated_at:=now();return new;end$$;
-- Create app_role enum type
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create bookings table
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  pincode TEXT,
  city TEXT,
  state TEXT,
  preferred_date DATE NOT NULL,
  preferred_time TEXT NOT NULL,
  scrap_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT,
  distance NUMERIC,
  pickup_fee NUMERIC DEFAULT 0,
  total_estimate NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled'))
);

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE (user_id, role)
);

-- Enable RLS on both tables
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check admin status
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_roles.user_id = is_admin.user_id
      AND role = 'admin'
  )
$$;

-- RLS Policies for bookings table
-- Allow anyone (including anonymous) to insert bookings
CREATE POLICY "Anyone can insert bookings"
  ON public.bookings FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only admins can view all bookings
CREATE POLICY "Admins can view all bookings"
  ON public.bookings FOR SELECT
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Only admins can update bookings
CREATE POLICY "Admins can update bookings"
  ON public.bookings FOR UPDATE
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Only admins can delete bookings
CREATE POLICY "Admins can delete bookings"
  ON public.bookings FOR DELETE
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- RLS Policies for user_roles table
-- Users can view their own role
CREATE POLICY "Users can view their own role"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Enable realtime for bookings table
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;alter table public.bookings add column photo_urls jsonb default '[]';
create function public.has_role(_user_id uuid,_role public.app_role) returns boolean language sql security definer set search_path=public as $$select exists(select 1 from public.user_roles where user_id=_user_id and role=_role)$$;
CREATE TABLE public.admin_push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  device_token text NOT NULL UNIQUE,
  platform text NOT NULL DEFAULT 'web',
  is_active boolean NOT NULL DEFAULT true,
  last_seen_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_push_subscriptions TO authenticated;
GRANT ALL ON public.admin_push_subscriptions TO service_role;

ALTER TABLE public.admin_push_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage own push subscriptions"
ON public.admin_push_subscriptions
FOR ALL
TO authenticated
USING (auth.uid() = user_id AND public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (auth.uid() = user_id AND public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TRIGGER admin_push_subscriptions_updated_at
BEFORE UPDATE ON public.admin_push_subscriptions
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();-- Separate business pipeline: never feeds scrap bookings or notifications.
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
grant all on all tables in schema public to service_role;
insert into auth.users values ('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
insert into public.user_roles(user_id,role) values ('11111111-1111-4111-8111-111111111111','admin');
insert into public.bookings(name,phone,address,preferred_date,preferred_time) values ('Historical fixture','0000000000','Test only',current_date,'Flexible');

create schema storage;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit integer,allowed_mime_types text[]);create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);alter table storage.objects enable row level security;grant usage on schema storage to authenticated,service_role;grant select on storage.objects to authenticated;

create table public.site_settings(id integer primary key,features jsonb not null);insert into public.site_settings values(1,'{"bookingsOpen":true,"photoUpload":true}');grant select on public.site_settings to service_role;
