-- Linked: outgoing signed webhooks (Zapier, Make, n8n, your own server).
create table if not exists public.webhooks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  url text not null check (url ~ '^https://'),
  description text,
  secret text not null,
  events text[] not null default '{}',
  enabled boolean not null default true,
  last_status integer,
  last_error text,
  last_delivery_at timestamptz,
  failures integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists webhooks_user_idx on public.webhooks(user_id) where enabled;

alter table public.webhooks enable row level security;
drop policy if exists webhooks_self_read on public.webhooks;
create policy webhooks_self_read on public.webhooks for select using (user_id = auth.uid());

grant all on public.webhooks to service_role;
grant select (id, workspace_id, user_id, url, description, events, enabled, last_status, last_error, last_delivery_at, failures, created_at) on public.webhooks to authenticated;
