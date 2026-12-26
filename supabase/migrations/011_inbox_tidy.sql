-- Senders the user has unsubscribed from, so they aren't offered again.
create table if not exists public.inbox_unsubscribes (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('gmail', 'outlook')),
  sender_email text not null,
  method text not null check (method in ('one_click', 'email', 'link')),
  created_at timestamptz not null default now(),
  unique (user_id, provider, sender_email)
);

alter table public.inbox_unsubscribes enable row level security;
drop policy if exists inbox_unsubscribes_self_read on public.inbox_unsubscribes;
create policy inbox_unsubscribes_self_read on public.inbox_unsubscribes for select using (user_id = auth.uid());

grant all on public.inbox_unsubscribes to service_role;
grant select on public.inbox_unsubscribes to authenticated;
