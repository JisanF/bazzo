-- Abandoned checkout alerts: the site saves a draft (real phone + address), the database
-- scheduler asks the checkout-alerts function every 5 minutes to message you on Telegram about
-- drafts older than 20 minutes that have no order from that phone.
create extension if not exists pg_net;
create extension if not exists pg_cron;

create table if not exists public.abandoned_checkouts (
  phone text primary key,
  address text not null,
  district text not null default '',
  items jsonb not null default '[]'::jsonb,
  total numeric not null default 0,
  device text not null default '',
  place text not null default '',
  ip text not null default '',
  status text not null default 'waiting',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  alerted_at timestamptz
);
alter table public.abandoned_checkouts enable row level security;
revoke all on public.abandoned_checkouts from anon, authenticated;

create or replace function public.claim_abandoned_checkouts()
returns setof public.abandoned_checkouts
language plpgsql security definer set search_path = public as $$
declare r public.abandoned_checkouts;
begin
  delete from abandoned_checkouts where updated_at < now() - interval '7 days';
  for r in select * from abandoned_checkouts
    where status = 'waiting' and updated_at < now() - interval '20 minutes'
    order by updated_at limit 10 for update skip locked
  loop
    if exists (select 1 from orders o where o.phone = r.phone and o.created_at >= r.created_at - interval '5 minutes') then
      update abandoned_checkouts set status = 'ordered' where phone = r.phone;
    else
      update abandoned_checkouts set status = 'alerted', alerted_at = now() where phone = r.phone;
      return next r;
    end if;
  end loop;
  return;
end; $$;
revoke all on function public.claim_abandoned_checkouts() from public, anon, authenticated;
grant execute on function public.claim_abandoned_checkouts() to service_role;

select cron.unschedule('abandoned-checkout-alerts') where exists (select 1 from cron.job where jobname = 'abandoned-checkout-alerts');
select cron.schedule('abandoned-checkout-alerts', '*/5 * * * *', $c$select net.http_post(url := 'https://jsuxmapdyrkiezvfspql.supabase.co/functions/v1/checkout-alerts', headers := '{"Content-Type":"application/json"}'::jsonb, body := '{}'::jsonb);$c$);
