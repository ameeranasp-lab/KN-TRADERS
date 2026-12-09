-- Preserve existing prices and history. Future automated suggestions require dated source evidence.
alter table public.rate_suggestions
  add column rate_id uuid,
  add column grade text,
  add column source_url text,
  add column source_observed_at timestamptz,
  add column based_on_updated_at timestamptz,
  add unique (rate_id, source_observed_at);

update public.rate_suggestions
set status = 'rejected', reviewed_at = now()
where status = 'pending' and source_observed_at is null;

create function public.publish_sourced_scrap_rates(suggestion_ids uuid[], automatic boolean default false)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  suggestion public.rate_suggestions%rowtype;
  material_row public.live_scrap_rates%rowtype;
  applied integer := 0;
begin
  if automatic and not exists (select 1 from public.rate_settings where id and auto_apply) then
    return 0;
  end if;

  for suggestion in
    select * from public.rate_suggestions
    where id = any(suggestion_ids) and status = 'pending'
    order by rate_id, source_observed_at desc, id
    for update
  loop
    select * into material_row
    from public.live_scrap_rates
    where id = suggestion.rate_id and is_active
    for update;

    if not found
      or suggestion.source_url is null or suggestion.source_url not like 'https://%'
      or suggestion.source_observed_at is null or suggestion.source_observed_at > now()
      or suggestion.source_observed_at <= now() - interval '1 hour'
      or material_row.updated_at is distinct from suggestion.based_on_updated_at
      or material_row.rate is distinct from suggestion.current_rate
      or material_row.material is distinct from suggestion.material
      or material_row.unit is distinct from suggestion.unit
      or coalesce(to_jsonb(material_row)->>'grade', '') is distinct from suggestion.grade
      or suggestion.margin_percent not between 5 and 70
      or suggestion.suggested_rate <= 0
      or suggestion.suggested_rate > suggestion.market_rate
      or abs(suggestion.suggested_rate - round(suggestion.market_rate * (1 - suggestion.margin_percent / 100), 2)) > 0.01
      or (material_row.rate > 0 and suggestion.suggested_rate not between material_row.rate * 0.8 - 0.000001 and material_row.rate * 1.2 + 0.000001)
      or exists (select 1 from public.rate_suggestions newer
        where newer.rate_id = suggestion.rate_id and newer.status = 'approved'
          and newer.source_observed_at > suggestion.source_observed_at)
    then
      update public.rate_suggestions set status = 'rejected', reviewed_at = now() where id = suggestion.id;
      continue;
    end if;

    -- The recovery schema has no explicit expiry or grade history. Keep its real observations.
    -- Newer schemas use their existing publication trigger for exact grade/unit identities.
    execute 'update public.live_scrap_rates
      set rate = $1, market_rate = $2, margin_percent = $3,
          trend = case when $1 > rate then ''up'' when $1 < rate then ''down'' else ''stable'' end,
          updated_by = ''market-feed'', updated_at = now()'
      || case when to_jsonb(material_row) ? 'valid_until' then ', valid_until = $5' else '' end
      || ' where id = $4'
    using suggestion.suggested_rate, suggestion.market_rate, suggestion.margin_percent,
      material_row.id, suggestion.source_observed_at + interval '1 day';
    if suggestion.grade = '' then
      insert into public.scrap_rate_history (item_name, rate, unit)
      values (suggestion.material, suggestion.suggested_rate, suggestion.unit);
    end if;

    update public.rate_suggestions set status = 'approved', reviewed_at = now() where id = suggestion.id;
    applied := applied + 1;
  end loop;

  return applied;
end
$$;

revoke all on function public.publish_sourced_scrap_rates(uuid[], boolean) from public, anon, authenticated;
grant execute on function public.publish_sourced_scrap_rates(uuid[], boolean) to service_role;
