-- Founding Lifetime: a one-time purchase, capped in quantity, with monthly
-- fair-use cloud allowances (on-device features stay unlimited).
alter table public.workspaces drop constraint if exists workspaces_plan_check;
alter table public.workspaces add constraint workspaces_plan_check check (plan in ('free', 'pro', 'lifetime'));

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  kind text not null check (kind in ('lifetime')),
  provider text not null default 'dodo',
  provider_payment_id text not null unique,
  amount_minor integer,
  currency text,
  status text not null default 'paid' check (status in ('paid', 'refunded')),
  created_at timestamptz not null default now()
);
create index if not exists purchases_ws_idx on public.purchases(workspace_id);
alter table public.purchases enable row level security;
drop policy if exists purchases_member_read on public.purchases;
create policy purchases_member_read on public.purchases for select using (public.is_workspace_member(workspace_id));
grant all on public.purchases to service_role;
grant select on public.purchases to authenticated;
