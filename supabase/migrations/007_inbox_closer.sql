-- Inbox Closer: replies you owe and replies you're waiting on, found in the
-- user's own Gmail / Outlook (through their Composio connection). We keep the
-- subject and one short quote per item, never message bodies.
create table if not exists public.inbox_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('gmail', 'outlook')),
  thread_id text not null,
  message_id text,
  direction text not null check (direction in ('you_owe', 'owed_to_you')),
  counterpart_name text,
  counterpart_email text,
  subject text,
  quote text,
  reason text,
  due_at timestamptz,
  status text not null default 'open' check (status in ('open', 'drafted', 'done', 'snoozed', 'dismissed')),
  snoozed_until timestamptz,
  action_id uuid references public.actions(id) on delete set null,
  related_capture_id uuid references public.captures(id) on delete set null,
  related_note text,
  web_link text,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, provider, thread_id, direction)
);
create index if not exists inbox_items_user_status_idx on public.inbox_items(user_id, status, last_message_at desc);
create index if not exists inbox_items_ws_idx on public.inbox_items(workspace_id);

create table if not exists public.inbox_scans (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  trigger text not null default 'manual' check (trigger in ('manual', 'scheduled')),
  threads integer not null default 0,
  found integer not null default 0,
  error text,
  created_at timestamptz not null default now()
);
create index if not exists inbox_scans_user_idx on public.inbox_scans(user_id, created_at desc);

alter table public.inbox_items enable row level security;
alter table public.inbox_scans enable row level security;
drop policy if exists inbox_items_self_read on public.inbox_items;
create policy inbox_items_self_read on public.inbox_items for select using (user_id = auth.uid() and public.is_workspace_member(workspace_id));
drop policy if exists inbox_scans_self_read on public.inbox_scans;
create policy inbox_scans_self_read on public.inbox_scans for select using (user_id = auth.uid());

grant all on public.inbox_items, public.inbox_scans to service_role;
grant select on public.inbox_items, public.inbox_scans to authenticated;

-- Replies sent in an existing thread.
alter table public.actions drop constraint if exists actions_kind_check;
alter table public.actions add constraint actions_kind_check check (kind in (
  'summarize', 'create_task', 'create_reminder', 'draft_email', 'send_email',
  'save_email_draft', 'create_calendar_event', 'send_slack_message',
  'create_external_task', 'draft_document', 'draft_agenda', 'reply_email'
));
