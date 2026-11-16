-- Stage 2: approved grade identity and publication history. Existing prices and dates are not refreshed.
alter table public.live_scrap_rates add column grade text not null default '';
alter table public.live_scrap_rates add column valid_until timestamptz;
alter table public.live_scrap_rates add constraint rate_expiry_after_publication check(valid_until is null or valid_until>updated_at);
alter table public.live_scrap_rates drop constraint live_scrap_rates_material_key;
alter table public.live_scrap_rates add unique(material,grade,unit);
create table public.rate_publications (
 id uuid primary key default gen_random_uuid(),rate_id uuid not null references public.live_scrap_rates(id),
 material text not null,grade text not null,unit text not null,rate numeric not null,
 recorded_at timestamptz not null,valid_until timestamptz
);
create index rate_publication_series_idx on public.rate_publications(rate_id,recorded_at desc);
alter table public.rate_publications enable row level security;
revoke all on public.rate_publications from public,anon,authenticated;
grant select on public.rate_publications to anon,authenticated;
grant all on public.rate_publications to service_role;
create policy public_rate_publications on public.rate_publications for select to anon,authenticated using(true);
create function private.record_rate_publication() returns trigger language plpgsql security definer set search_path='' as $$begin
 if tg_op='INSERT' or row(new.rate,new.material,new.grade,new.unit,new.valid_until) is distinct from row(old.rate,old.material,old.grade,old.unit,old.valid_until) then
 insert into public.rate_publications(rate_id,material,grade,unit,rate,recorded_at,valid_until) values(new.id,new.material,new.grade,new.unit,new.rate,new.updated_at,new.valid_until);
 end if;
 return new;
end $$;
revoke all on function private.record_rate_publication() from public,anon,authenticated;
create trigger rate_publication_record after insert or update on public.live_scrap_rates for each row execute function private.record_rate_publication();
do $$begin if exists(select 1 from pg_publication where pubname='supabase_realtime') then alter publication supabase_realtime add table public.rate_publications;end if;end$$;

-- A timestamp-only write or metadata edit cannot refresh an old quote.
create function private.rate_publication_time() returns trigger language plpgsql security invoker set search_path='' as $$begin
 if tg_op='INSERT' then new.updated_at:=now();elsif row(new.rate,new.material,new.grade,new.unit,new.valid_until) is distinct from row(old.rate,old.material,old.grade,old.unit,old.valid_until) then new.updated_at:=now();else new.updated_at:=old.updated_at;end if;
 return new;
end $$;
revoke all on function private.rate_publication_time() from public,anon,authenticated;
create trigger rate_publication_time before insert or update on public.live_scrap_rates for each row execute function private.rate_publication_time();
