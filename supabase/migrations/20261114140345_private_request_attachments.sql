-- Stage 3: optional customer uploads after a saved request, never public URLs.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('request-files','request-files',false,5242880,array['image/jpeg','image/png','image/webp','application/pdf','text/csv']) on conflict(id) do nothing;
create table public.request_attachments (
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null,request_id uuid not null,
 upload_key uuid not null,kind text not null check(kind in ('photo','inventory')),file_name text not null,
 size integer not null check(size between 1 and 5242880),content_hash text not null check(content_hash ~ '^[a-f0-9]{64}$'),
 object_path text not null unique,status text not null default 'reserved' check(status in ('reserved','uploaded')),
 created_at timestamptz not null default now(),unique(request_id,upload_key),foreign key(workspace_id,request_id) references public.service_requests(workspace_id,id)
);
alter table public.request_attachments enable row level security;
revoke all on public.request_attachments from public,anon,authenticated;
grant select on public.request_attachments to authenticated;
grant all on public.request_attachments to service_role;
create policy attachment_member_read on public.request_attachments for select to authenticated using(private.workspace_member(workspace_id));
create policy request_files_member_read on storage.objects for select to authenticated using(bucket_id='request-files' and exists(select 1 from public.request_attachments a where a.object_path=name and a.status='uploaded' and private.workspace_member(a.workspace_id)));
create function public.reserve_request_attachment(p_origin text,p_reference text,p_secret_hash text,p_upload_key uuid,p_kind text,p_file_name text,p_size integer,p_content_hash text,p_extension text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.service_requests;a public.request_attachments;v uuid:=gen_random_uuid();
begin
 select sr.* into r from public.service_requests sr join private.request_keys k on k.request_id=sr.id and k.workspace_id=sr.workspace_id join public.workspaces w on w.id=sr.workspace_id where sr.reference=p_reference and k.secret_hash=p_secret_hash and w.active and w.public_origin=p_origin for update of sr;
 if not found or r.service not in ('PICKUP','SCRAP_QUOTE','BULK') then raise exception 'invalid_access';end if;
 if p_kind not in ('photo','inventory') or p_extension not in ('jpg','png','webp','pdf','csv') or (p_kind='photo' and p_extension not in ('jpg','png','webp')) or (p_kind='inventory' and p_extension not in ('pdf','csv')) or length(p_file_name) not between 1 and 150 then raise exception 'invalid_file';end if;
 select * into a from public.request_attachments where request_id=r.id and upload_key=p_upload_key;
 if p_kind='photo' and (a.id is null or a.status<>'uploaded') and not coalesce((select (features->>'photoUpload')::boolean from public.site_settings where id=1),false) then raise exception 'photos_closed';end if;
 if a.id is not null then
 if row(a.kind,a.file_name,a.size,a.content_hash) is distinct from row(p_kind,p_file_name,p_size,p_content_hash) then raise exception 'request_conflict';end if;
 return jsonb_build_object('attachmentId',a.id,'objectPath',a.object_path,'workspaceId',r.workspace_id,'uploaded',a.status='uploaded');end if;
 if (select count(*) from public.request_attachments where request_id=r.id and kind=p_kind)>=(case when p_kind='photo' then 5 else 1 end) then raise exception 'file_limit';end if;
 insert into public.request_attachments(id,workspace_id,request_id,upload_key,kind,file_name,size,content_hash,object_path) values(v,r.workspace_id,r.id,p_upload_key,p_kind,p_file_name,p_size,p_content_hash,r.workspace_id::text||'/'||r.id::text||'/'||v::text||'.'||p_extension) returning * into a;
 return jsonb_build_object('attachmentId',a.id,'objectPath',a.object_path,'workspaceId',r.workspace_id,'uploaded',false);
end $$;
revoke all on function public.reserve_request_attachment(text,text,text,uuid,text,text,integer,text,text) from public,anon,authenticated;
grant execute on function public.reserve_request_attachment(text,text,text,uuid,text,text,integer,text,text) to service_role;
