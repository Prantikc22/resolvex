-- ResolveX 2.0 core schema.
-- Multi-tenant from day one: every row of user data belongs to a workspace,
-- and row-level security admits only members of that workspace. Every user
-- gets a personal workspace on signup; team workspaces use the same model.

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;
create extension if not exists vector;

-- ---------------------------------------------------------------------------
-- Tenancy
-- ---------------------------------------------------------------------------

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  kind text not null default 'personal' check (kind in ('personal', 'team')),
  owner_id uuid not null references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index if not exists workspace_members_user_idx on public.workspace_members(user_id);

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  timezone text not null default 'UTC',
  default_workspace_id uuid references public.workspaces(id) on delete set null,
  -- writing_mode, transcription_engine, remove_fillers, save_memory_suggestions,
  -- retain_audio_days, language, shortcuts ...
  preferences jsonb not null default '{}'::jsonb,
  onboarding jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_workspace_member(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = target and user_id = auth.uid()
  );
$$;

create or replace function public.is_workspace_admin(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = target and user_id = auth.uid() and role in ('owner', 'admin')
  );
$$;

-- New users get a profile and a personal workspace.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_workspace uuid;
  display_name text;
begin
  display_name := coalesce(
    nullif(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'name', ''),
    split_part(coalesce(new.email, 'You'), '@', 1)
  );
  insert into public.workspaces (name, kind, owner_id)
  values (display_name || '''s workspace', 'personal', new.id)
  returning id into new_workspace;
  insert into public.workspace_members (workspace_id, user_id, role)
  values (new_workspace, new.id, 'owner');
  insert into public.profiles (user_id, full_name, email, default_workspace_id, timezone)
  values (
    new.id,
    display_name,
    new.email,
    new_workspace,
    coalesce(nullif(new.raw_user_meta_data->>'timezone', ''), 'UTC')
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Desktop devices (token auth for the macOS / Windows app)
-- ---------------------------------------------------------------------------

create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  platform text not null default 'macos',
  app_version text,
  token_hash text not null unique,
  last_seen_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists devices_user_idx on public.devices(user_id);

-- Short-lived pairing codes. Service role only (no RLS policies).
create table if not exists public.device_link_codes (
  code text primary key,
  poll_secret_hash text not null,
  device_name text not null,
  platform text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'consumed', 'expired')),
  device_id uuid references public.devices(id) on delete cascade,
  token_ciphertext text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Captures: every piece of source material (dictation, notes, meetings,
-- recordings, documents, screen context) lives here and feeds memory.
-- ---------------------------------------------------------------------------

create table if not exists public.captures (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('dictation', 'voice_note', 'note', 'meeting', 'recording', 'document', 'screen', 'import')),
  title text not null default 'Untitled',
  content text not null default '',
  summary text,
  -- structured meeting / document intelligence (decisions, action items, ...)
  insights jsonb not null default '{}'::jsonb,
  -- [{start_ms, end_ms, speaker, text}]
  segments jsonb not null default '[]'::jsonb,
  status text not null default 'ready' check (status in ('uploading', 'processing', 'ready', 'failed')),
  error text,
  duration_seconds integer,
  language text,
  source_app text,
  audio_path text,
  audio_expires_at timestamptz,
  include_in_memory boolean not null default true,
  processed_at timestamptz,
  client_id text,
  metadata jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(summary, '')), 'B') ||
    setweight(to_tsvector('english', left(coalesce(content, ''), 200000)), 'C')
  ) stored
);
create index if not exists captures_ws_time_idx on public.captures(workspace_id, occurred_at desc);
create index if not exists captures_kind_idx on public.captures(workspace_id, kind, occurred_at desc);
create index if not exists captures_search_idx on public.captures using gin(search);
-- Idempotent uploads from clients that retry after a dropped connection.
create unique index if not exists captures_client_id_idx on public.captures(workspace_id, client_id) where client_id is not null;

create table if not exists public.capture_chunks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  capture_id uuid not null references public.captures(id) on delete cascade,
  ordinal integer not null,
  content text not null,
  start_ms integer,
  speaker text,
  embedding vector(1536),
  search tsvector generated always as (to_tsvector('english', content)) stored,
  created_at timestamptz not null default now(),
  unique (capture_id, ordinal)
);
create index if not exists capture_chunks_ws_idx on public.capture_chunks(workspace_id);
create index if not exists capture_chunks_search_idx on public.capture_chunks using gin(search);
create index if not exists capture_chunks_embedding_idx on public.capture_chunks using hnsw (embedding vector_cosine_ops);

-- ---------------------------------------------------------------------------
-- People and projects
-- ---------------------------------------------------------------------------

create table if not exists public.entities (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  kind text not null check (kind in ('person', 'project', 'organization')),
  name text not null,
  normalized_name text not null,
  email text,
  notes text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, kind, normalized_name)
);
create index if not exists entities_trgm_idx on public.entities using gin(name gin_trgm_ops);

create table if not exists public.capture_entities (
  capture_id uuid not null references public.captures(id) on delete cascade,
  entity_id uuid not null references public.entities(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  primary key (capture_id, entity_id)
);
create index if not exists capture_entities_entity_idx on public.capture_entities(entity_id);

-- ---------------------------------------------------------------------------
-- Memories: decisions, commitments, facts, preferences, important dates.
-- AI-inferred items start as "suggested" and are never presented as fact
-- until the user confirms them.
-- ---------------------------------------------------------------------------

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('decision', 'commitment', 'fact', 'preference', 'date', 'insight')),
  content text not null,
  status text not null default 'suggested' check (status in ('suggested', 'confirmed', 'rejected')),
  origin text not null default 'ai_inferred' check (origin in ('ai_inferred', 'user')),
  confidence real,
  source_capture_id uuid references public.captures(id) on delete set null,
  source_quote text,
  entity_ids uuid[] not null default '{}',
  relevant_at timestamptz,
  dedupe_key text,
  embedding vector(1536),
  search tsvector generated always as (to_tsvector('english', content || ' ' || coalesce(source_quote, ''))) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists memories_ws_idx on public.memories(workspace_id, status, created_at desc);
create index if not exists memories_search_idx on public.memories using gin(search);
create index if not exists memories_embedding_idx on public.memories using hnsw (embedding vector_cosine_ops);
create unique index if not exists memories_dedupe_idx on public.memories(workspace_id, dedupe_key) where dedupe_key is not null;

-- ---------------------------------------------------------------------------
-- Tasks, commitments and reminders
-- ---------------------------------------------------------------------------

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 500),
  notes text,
  status text not null default 'open' check (status in ('suggested', 'open', 'done', 'dismissed')),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  due_at timestamptz,
  due_has_time boolean not null default false,
  timezone text,
  owner_name text,
  is_commitment boolean not null default false,
  counterpart_entity_id uuid references public.entities(id) on delete set null,
  source_capture_id uuid references public.captures(id) on delete set null,
  source_quote text,
  origin text not null default 'user' check (origin in ('user', 'ai_inferred', 'action')),
  dedupe_key text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists tasks_ws_status_idx on public.tasks(workspace_id, status, due_at);
create unique index if not exists tasks_dedupe_idx on public.tasks(workspace_id, dedupe_key) where dedupe_key is not null;

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete cascade,
  title text not null,
  remind_at timestamptz not null,
  timezone text not null default 'UTC',
  status text not null default 'scheduled' check (status in ('scheduled', 'delivered', 'dismissed', 'cancelled')),
  delivered_at timestamptz,
  delivery jsonb not null default '{}'::jsonb,
  source_capture_id uuid references public.captures(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists reminders_due_idx on public.reminders(status, remind_at);
create index if not exists reminders_ws_idx on public.reminders(workspace_id, remind_at);

-- ---------------------------------------------------------------------------
-- Actions: the follow-through engine. Every proposed step is a row with an
-- explicit lifecycle. External effects run only after approval, exactly once.
-- ---------------------------------------------------------------------------

create table if not exists public.action_plans (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  instruction text not null,
  summary text,
  -- [{ref, capture_id, title, kind, occurred_at, quote}]
  evidence jsonb not null default '[]'::jsonb,
  status text not null default 'open' check (status in ('open', 'done', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists action_plans_ws_idx on public.action_plans(workspace_id, created_at desc);

create table if not exists public.actions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id uuid references public.action_plans(id) on delete cascade,
  position integer not null default 0,
  kind text not null check (kind in (
    'summarize', 'create_task', 'create_reminder', 'draft_email', 'send_email',
    'create_calendar_event', 'draft_document', 'draft_agenda'
  )),
  title text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'proposed' check (status in ('proposed', 'approved', 'executing', 'completed', 'failed', 'cancelled')),
  requires_approval boolean not null default true,
  -- external = leaves ResolveX (email, calendar). Always requires approval.
  external boolean not null default false,
  idempotency_key text not null default gen_random_uuid()::text,
  result jsonb,
  error text,
  approved_at timestamptz,
  approved_by uuid references auth.users(id) on delete set null,
  started_at timestamptz,
  completed_at timestamptz,
  source_capture_id uuid references public.captures(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, idempotency_key)
);
create index if not exists actions_ws_status_idx on public.actions(workspace_id, status, created_at desc);
create index if not exists actions_plan_idx on public.actions(plan_id, position);

-- ---------------------------------------------------------------------------
-- Assistant conversations
-- ---------------------------------------------------------------------------

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists conversations_ws_idx on public.conversations(workspace_id, user_id, updated_at desc);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  citations jsonb not null default '[]'::jsonb,
  -- what context was used: {selection, screen, memory}
  context jsonb not null default '{}'::jsonb,
  plan_id uuid references public.action_plans(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists messages_conversation_idx on public.messages(conversation_id, created_at);

-- ---------------------------------------------------------------------------
-- Personal vocabulary for dictation
-- ---------------------------------------------------------------------------

create table if not exists public.vocabulary (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  term text not null check (char_length(term) between 1 and 80),
  sounds_like text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (user_id, term)
);

-- ---------------------------------------------------------------------------
-- Integrations (connections are held by Composio; we keep metadata only)
-- ---------------------------------------------------------------------------

create table if not exists public.integrations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null default 'composio',
  toolkit text not null,
  connected_account_id text,
  status text not null default 'pending' check (status in ('pending', 'active', 'error', 'disconnected')),
  account_label text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, user_id, toolkit)
);

-- ---------------------------------------------------------------------------
-- Billing and metering
-- ---------------------------------------------------------------------------

create table if not exists public.subscriptions (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  provider text not null default 'dodo',
  provider_customer_id text,
  provider_subscription_id text,
  plan text not null default 'pro',
  status text not null,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.billing_events (
  event_id text primary key,
  provider text not null,
  event_type text not null,
  occurred_at timestamptz,
  created_at timestamptz not null default now()
);

-- Per-period usage counters, consumed atomically on the server.
create table if not exists public.usage_counters (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  period_start date not null,
  metric text not null check (metric in ('voice_seconds', 'ai_requests', 'context_requests', 'actions')),
  used numeric not null default 0,
  primary key (workspace_id, period_start, metric)
);

create table if not exists public.usage_events (
  id bigserial primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  metric text not null,
  amount numeric not null,
  feature text,
  model text,
  input_tokens integer,
  output_tokens integer,
  cost_usd numeric,
  created_at timestamptz not null default now()
);
create index if not exists usage_events_ws_idx on public.usage_events(workspace_id, created_at desc);

-- Consume `amount` of `metric` if it fits within `max_allowed` for the period.
-- Returns the new total, or null when the budget would be exceeded.
create or replace function public.consume_usage(
  target_workspace uuid,
  target_metric text,
  target_period date,
  amount numeric,
  max_allowed numeric
) returns numeric
language plpgsql
security definer
set search_path = public
as $$
declare
  new_total numeric;
begin
  insert into public.usage_counters (workspace_id, period_start, metric, used)
  values (target_workspace, target_period, target_metric, 0)
  on conflict do nothing;

  update public.usage_counters
     set used = used + amount
   where workspace_id = target_workspace
     and period_start = target_period
     and metric = target_metric
     and used + amount <= max_allowed
  returning used into new_total;

  return new_total;
end;
$$;
revoke all on function public.consume_usage(uuid, text, date, numeric, numeric) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Product analytics (first-party, no third-party trackers) and audit trail
-- ---------------------------------------------------------------------------

create table if not exists public.analytics_events (
  id bigserial primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists analytics_events_name_idx on public.analytics_events(name, created_at desc);
create index if not exists analytics_events_user_idx on public.analytics_events(user_id, name);

create table if not exists public.audit_log (
  id bigserial primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  target text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_log_ws_idx on public.audit_log(workspace_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Hybrid retrieval: full-text rank fused with vector similarity (RRF).
-- Works with full-text alone when no embedding is supplied.
-- ---------------------------------------------------------------------------

create or replace function public.search_memory(
  target_workspace uuid,
  query_text text,
  query_embedding vector(1536) default null,
  match_count integer default 12,
  kinds text[] default null,
  since timestamptz default null
) returns table (
  chunk_id uuid,
  capture_id uuid,
  content text,
  start_ms integer,
  speaker text,
  title text,
  kind text,
  occurred_at timestamptz,
  score double precision
)
language sql
stable
security invoker
set search_path = public
as $$
  with q as (
    select websearch_to_tsquery('english', coalesce(query_text, '')) as tsq
  ),
  scoped as (
    select ch.*, c.title, c.kind, c.occurred_at
    from public.capture_chunks ch
    join public.captures c on c.id = ch.capture_id
    where ch.workspace_id = target_workspace
      and c.include_in_memory
      and (kinds is null or c.kind = any(kinds))
      and (since is null or c.occurred_at >= since)
  ),
  text_hits as (
    select s.id, row_number() over (order by ts_rank_cd(s.search, q.tsq) desc) as r
    from scoped s, q
    where s.search @@ q.tsq
    limit 40
  ),
  vector_hits as (
    select s.id, row_number() over (order by s.embedding <=> query_embedding) as r
    from scoped s
    where query_embedding is not null and s.embedding is not null
    order by s.embedding <=> query_embedding
    limit 40
  ),
  fused as (
    select id, sum(1.0 / (60 + r)) as score
    from (select * from text_hits union all select * from vector_hits) hits
    group by id
  )
  select s.id, s.capture_id, s.content, s.start_ms, s.speaker, s.title, s.kind, s.occurred_at, f.score
  from fused f join scoped s on s.id = f.id
  order by f.score desc
  limit match_count;
$$;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.profiles enable row level security;
alter table public.devices enable row level security;
alter table public.device_link_codes enable row level security;
alter table public.captures enable row level security;
alter table public.capture_chunks enable row level security;
alter table public.entities enable row level security;
alter table public.capture_entities enable row level security;
alter table public.memories enable row level security;
alter table public.tasks enable row level security;
alter table public.reminders enable row level security;
alter table public.action_plans enable row level security;
alter table public.actions enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.vocabulary enable row level security;
alter table public.integrations enable row level security;
alter table public.subscriptions enable row level security;
alter table public.billing_events enable row level security;
alter table public.usage_counters enable row level security;
alter table public.usage_events enable row level security;
alter table public.analytics_events enable row level security;
alter table public.audit_log enable row level security;

drop policy if exists workspaces_read on public.workspaces;
create policy workspaces_read on public.workspaces for select using (public.is_workspace_member(id));
drop policy if exists workspaces_update on public.workspaces;
create policy workspaces_update on public.workspaces for update using (public.is_workspace_admin(id)) with check (public.is_workspace_admin(id));

drop policy if exists members_read on public.workspace_members;
create policy members_read on public.workspace_members for select using (public.is_workspace_member(workspace_id));

drop policy if exists profiles_self on public.profiles;
create policy profiles_self on public.profiles for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists devices_self on public.devices;
create policy devices_self on public.devices for select using (user_id = auth.uid());

-- Workspace-scoped user data: members may read and write.
do $$
declare
  t text;
begin
  foreach t in array array[
    'captures', 'capture_chunks', 'entities', 'capture_entities', 'memories',
    'tasks', 'reminders', 'action_plans', 'conversations', 'messages', 'vocabulary'
  ] loop
    execute format('drop policy if exists %I on public.%I', t || '_member', t);
    execute format(
      'create policy %I on public.%I for all using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id))',
      t || '_member', t
    );
  end loop;
end $$;

-- Actions change state only through the server (approval + execution), but
-- members can read them.
drop policy if exists actions_member_read on public.actions;
create policy actions_member_read on public.actions for select using (public.is_workspace_member(workspace_id));

drop policy if exists integrations_member_read on public.integrations;
create policy integrations_member_read on public.integrations for select using (public.is_workspace_member(workspace_id));

drop policy if exists subscriptions_member_read on public.subscriptions;
create policy subscriptions_member_read on public.subscriptions for select using (public.is_workspace_member(workspace_id));

drop policy if exists usage_counters_member_read on public.usage_counters;
create policy usage_counters_member_read on public.usage_counters for select using (public.is_workspace_member(workspace_id));

drop policy if exists usage_events_member_read on public.usage_events;
create policy usage_events_member_read on public.usage_events for select using (public.is_workspace_member(workspace_id));

drop policy if exists audit_member_read on public.audit_log;
create policy audit_member_read on public.audit_log for select using (public.is_workspace_member(workspace_id));

-- updated_at triggers
do $$
declare
  t text;
begin
  foreach t in array array[
    'workspaces', 'profiles', 'captures', 'entities', 'memories', 'tasks',
    'reminders', 'action_plans', 'actions', 'conversations', 'integrations'
  ] loop
    execute format('drop trigger if exists %I on public.%I', t || '_touch', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.touch_updated_at()', t || '_touch', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Private storage for recordings and imported documents.
-- Objects live under "<workspace_id>/..." and only members may touch them.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit)
values ('captures', 'captures', false, 524288000)
on conflict (id) do nothing;

drop policy if exists captures_storage_member on storage.objects;
create policy captures_storage_member on storage.objects for all
  using (bucket_id = 'captures' and public.is_workspace_member(((storage.foldername(name))[1])::uuid))
  with check (bucket_id = 'captures' and public.is_workspace_member(((storage.foldername(name))[1])::uuid));
