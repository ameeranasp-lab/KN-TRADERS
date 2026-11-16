-- Optional operational setup AFTER all migrations/functions and handset verification.
-- Run in the managed Supabase SQL editor as its owner. No credentials belong in Git.
-- Enable pg_net, pg_cron and supabase_vault in the project first.
-- Set REQUEST_ALERT_WORKER_SECRET (>=32 random characters) as an Edge secret.
-- In Vault, securely create the SAME value named request_alert_worker_secret,
-- plus request_alert_worker_url = https://<project-ref>.supabase.co/functions/v1/request-alert-worker.
-- This setup never enables REQUEST_PUSH_ENABLED or verifies a handset.
create or replace function private.dispatch_request_alerts() returns void
language plpgsql security definer set search_path='' as $$
declare worker_url text;worker_secret text;
begin
 select decrypted_secret into worker_url from vault.decrypted_secrets where name='request_alert_worker_url';
 select decrypted_secret into worker_secret from vault.decrypted_secrets where name='request_alert_worker_secret';
 if worker_url is null or worker_secret is null or length(worker_secret)<32 then return;end if;
 if worker_url !~ '^https://[a-z0-9]+\.supabase\.co/functions/v1/request-alert-worker$' then raise exception 'invalid_worker_url';end if;
 perform net.http_post(url:=worker_url,headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||worker_secret),body:='{}'::jsonb,timeout_milliseconds:=5000);
end $$;
revoke all on function private.dispatch_request_alerts() from public,anon,authenticated;
create or replace function private.wake_request_alerts() returns trigger
language plpgsql security definer set search_path='' as $$begin
 -- pg_net processes this request only after the surrounding intake transaction commits.
 -- A wake failure must not discard a genuine enquiry. Durable cron reclaims pending work.
 begin perform private.dispatch_request_alerts();exception when others then null;end;
 return new;
end $$;
revoke all on function private.wake_request_alerts() from public,anon,authenticated;
drop trigger if exists wake_request_alerts on public.alert_jobs;
create trigger wake_request_alerts after insert on public.alert_jobs for each statement execute function private.wake_request_alerts();
-- Re-running replaces only this app's named job.
select cron.unschedule(jobid) from cron.job where jobname='kn-service-request-alerts';
select cron.schedule('kn-service-request-alerts','* * * * *','select private.dispatch_request_alerts()');
