-- One rolling minute bucket per authenticated user; no customer address stored.
create table if not exists public.transport_quote_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_start timestamptz not null,
  requests integer not null
);
alter table public.transport_quote_limits enable row level security;
revoke all on public.transport_quote_limits from anon, authenticated;
create or replace function public.allow_transport_quote()
returns boolean language plpgsql security definer set search_path = public as $$
declare n integer; bucket timestamptz := date_trunc('minute', now());
begin
  if auth.uid() is null then return false; end if;
  insert into public.transport_quote_limits as limits(user_id, window_start, requests)
  values (auth.uid(), bucket, 1)
  on conflict (user_id) do update
    set requests = case when limits.window_start = bucket then limits.requests + 1 else 1 end,
        window_start = bucket
  returning requests into n;
  return n <= 5;
end;
$$;
revoke all on function public.allow_transport_quote() from public, anon;
grant execute on function public.allow_transport_quote() to authenticated;
