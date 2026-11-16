-- Reference tracking codes never expose contacts, raw codes, or private request data.
create table private.reference_tracking_otps (
 challenge_id uuid primary key,
 workspace_id uuid not null,
 request_id uuid not null,
 reference text not null,
 origin text not null,
 method text not null check (method in ('email','sms')),
 contact_hash text not null check (contact_hash ~ '^[a-f0-9]{64}$'),
 code_hash text not null check (code_hash ~ '^[a-f0-9]{64}$'),
 created_at timestamptz not null default clock_timestamp(),
 expires_at timestamptz not null default clock_timestamp()+interval '10 minutes',
 accepted_at timestamptz,
 invalidated_at timestamptz,
 consumed_at timestamptz,
 attempts integer not null default 0 check (attempts between 0 and 5),
 foreign key (workspace_id,request_id) references public.service_requests(workspace_id,id) on delete cascade,
 check (expires_at > created_at)
);
create index reference_tracking_request_quota_idx on private.reference_tracking_otps(workspace_id,request_id,created_at);
create index reference_tracking_contact_quota_idx on private.reference_tracking_otps(contact_hash,created_at);
alter table private.reference_tracking_otps enable row level security;
revoke all on private.reference_tracking_otps from public,anon,authenticated;
grant usage on schema private to service_role;
grant all on private.reference_tracking_otps to service_role;

-- Only the Edge Function can resolve HMAC context. No destination is returned here.
create function public.reference_tracking_otp_context(p_origin text,p_reference text,p_challenge uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('workspaceId',r.workspace_id,'method',o.method)
 from public.service_requests r join public.workspaces w on w.id=r.workspace_id
 left join private.reference_tracking_otps o on o.workspace_id=r.workspace_id and o.request_id=r.id
  and o.challenge_id=p_challenge and o.reference=r.reference and o.origin=p_origin
 where w.active and w.public_origin=p_origin and r.reference=p_reference
  and (p_challenge is null or o.challenge_id is not null)
 limit 1
$$;

create function public.begin_reference_tracking_otp(p_origin text,p_reference text,p_workspace uuid,p_challenge uuid,p_method text,p_code_hash text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.service_requests; destination text; contact_digest text; moment timestamptz;
begin
 if p_challenge is null or p_method is null or p_method not in ('email','sms') or p_code_hash is null or p_code_hash !~ '^[a-f0-9]{64}$' then return null; end if;
 -- Row locking serializes all delivery methods for this reference.
 select sr.* into r from public.service_requests sr join public.workspaces w on w.id=sr.workspace_id
 where sr.workspace_id=p_workspace and sr.reference=p_reference and w.active and w.public_origin=p_origin for update of sr;
 if not found then return null; end if;
 if p_method='email' then
  destination:=lower(btrim(r.email));
  if destination !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or char_length(destination)>254 then return null; end if;
 else
  destination:=regexp_replace(r.phone,'[[:space:]().-]','','g');
  if destination ~ '^[6-9][0-9]{9}$' then destination:='+91'||destination;
  elsif destination ~ '^00[1-9][0-9]{7,14}$' then destination:='+'||substr(destination,3); end if;
  if destination !~ '^\+[1-9][0-9]{7,14}$' then return null; end if;
 end if;
 contact_digest:=encode(sha256(convert_to(p_method||':'||destination,'UTF8')),'hex');
 -- This shared lock also protects the same contact across different workspaces.
 perform pg_advisory_xact_lock(hashtextextended('reference-tracking-contact:'||contact_digest,0));
 moment:=clock_timestamp();
 if (select count(*) from private.reference_tracking_otps o where o.workspace_id=r.workspace_id and o.request_id=r.id and o.created_at>moment-interval '1 hour')>=3
 or (select count(*) from private.reference_tracking_otps o where o.contact_hash=contact_digest and o.created_at>moment-interval '1 hour')>=6 then return null; end if;
 insert into private.reference_tracking_otps(challenge_id,workspace_id,request_id,reference,origin,method,contact_hash,code_hash,created_at,expires_at)
 values(p_challenge,r.workspace_id,r.id,r.reference,p_origin,p_method,contact_digest,p_code_hash,moment,moment+interval '10 minutes');
 return jsonb_build_object('destination',destination,'method',p_method);
end $$;

-- A failed delivery is irreversible. A stale success cannot revive its code.
create function public.finish_reference_tracking_otp(p_origin text,p_reference text,p_challenge uuid,p_accepted boolean)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if p_accepted is true then
  update private.reference_tracking_otps o set accepted_at=coalesce(o.accepted_at,clock_timestamp())
  where o.challenge_id=p_challenge and o.origin=p_origin and o.reference=p_reference
   and o.invalidated_at is null and o.consumed_at is null and o.expires_at>clock_timestamp()
   and exists(select 1 from public.workspaces w where w.id=o.workspace_id and w.active and w.public_origin=p_origin);
 else
  update private.reference_tracking_otps o set invalidated_at=coalesce(o.invalidated_at,clock_timestamp()),accepted_at=null
  where o.challenge_id=p_challenge and o.origin=p_origin and o.reference=p_reference;
 end if;
 return found;
end $$;

create function public.verify_reference_tracking_otp(p_origin text,p_reference text,p_workspace uuid,p_challenge uuid,p_code_hash text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare challenge private.reference_tracking_otps; result jsonb;
begin
 select o.* into challenge from private.reference_tracking_otps o
 where o.challenge_id=p_challenge and o.workspace_id=p_workspace and o.reference=p_reference and o.origin=p_origin for update;
 if not found or challenge.accepted_at is null or challenge.invalidated_at is not null or challenge.consumed_at is not null
  or challenge.expires_at<=clock_timestamp() or challenge.attempts>=5 then return null; end if;
 if not exists(select 1 from public.service_requests r join public.workspaces w on w.id=r.workspace_id
  where r.workspace_id=challenge.workspace_id and r.id=challenge.request_id and r.reference=p_reference and w.active and w.public_origin=p_origin) then return null; end if;
 -- Return on a wrong hash rather than raising: raising would roll back attempts.
 update private.reference_tracking_otps set attempts=attempts+1 where challenge_id=p_challenge;
 if p_code_hash is null or p_code_hash<>challenge.code_hash then return null; end if;
 select jsonb_build_object('reference',r.reference,'service',r.service,'status',r.status,'createdAt',r.created_at,'updatedAt',r.updated_at,
  'history',coalesce((select jsonb_agg(jsonb_build_object('event',h.event,'public_message',h.public_message,'created_at',h.created_at) order by h.created_at) from public.request_history h where h.workspace_id=r.workspace_id and h.request_id=r.id and (h.event<>'internal_note' or h.public_message<>'')),'[]'::jsonb),
  'quotes',coalesce((select jsonb_agg(jsonb_build_object('revision',q.revision,'amount',q.amount,'currency',q.currency,'text',q.text,'created_at',q.created_at) order by q.revision) from public.request_quotes q where q.workspace_id=r.workspace_id and q.request_id=r.id and q.status='issued'),'[]'::jsonb))
 into result from public.service_requests r join public.workspaces w on w.id=r.workspace_id
 where r.workspace_id=challenge.workspace_id and r.id=challenge.request_id and r.reference=p_reference and w.active and w.public_origin=p_origin;
 if result is null then return null; end if;
 update private.reference_tracking_otps set consumed_at=clock_timestamp() where challenge_id=p_challenge;
 return result;
end $$;

revoke all on function public.reference_tracking_otp_context(text,text,uuid),public.begin_reference_tracking_otp(text,text,uuid,uuid,text,text),public.finish_reference_tracking_otp(text,text,uuid,boolean),public.verify_reference_tracking_otp(text,text,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.reference_tracking_otp_context(text,text,uuid),public.begin_reference_tracking_otp(text,text,uuid,uuid,text,text),public.finish_reference_tracking_otp(text,text,uuid,boolean),public.verify_reference_tracking_otp(text,text,uuid,uuid,text) to service_role;
