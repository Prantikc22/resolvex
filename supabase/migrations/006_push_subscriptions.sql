-- Web Push: one row per browser / Android app install that asked for reminder
-- notifications. The server (service_role) sends pushes; signed-in clients may
-- only see and remove their own rows.
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  failures integer not null default 0,
  last_success_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions(user_id);

alter table public.push_subscriptions enable row level security;
drop policy if exists push_subscriptions_self_read on public.push_subscriptions;
create policy push_subscriptions_self_read on public.push_subscriptions for select using (user_id = auth.uid());
drop policy if exists push_subscriptions_self_delete on public.push_subscriptions;
create policy push_subscriptions_self_delete on public.push_subscriptions for delete using (user_id = auth.uid());

grant all on public.push_subscriptions to service_role;
grant select, delete on public.push_subscriptions to authenticated;

-- The minute-by-minute reminder sender is triggered from the database
-- (Vercel Hobby cron runs only daily). The job itself is scheduled by
-- `npm run push:schedule`, which keeps CRON_SECRET in Supabase Vault.
create extension if not exists pg_cron;
create extension if not exists pg_net;
