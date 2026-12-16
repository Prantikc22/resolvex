-- AppSumo licensing. AppSumo creates and owns every license key; its webhook
-- tells us when a key is purchased, activated, upgraded, downgraded or
-- deactivated, and the buyer attaches the key to a workspace by signing in
-- through AppSumo's OAuth flow. Support looks customers up by license_key.
create table if not exists public.appsumo_licenses (
  license_key text primary key,
  tier integer not null default 1,
  status text not null default 'inactive' check (status in ('inactive', 'active')),
  workspace_id uuid references public.workspaces(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  prev_license_key text,
  -- Ordering: the created_at (ms) and rank of the last event applied, so a
  -- retried older event never overrides a newer one (a refund always wins).
  last_event text,
  last_event_created_at bigint,
  last_event_rank integer,
  test boolean not null default false,
  claimed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists appsumo_licenses_ws_idx on public.appsumo_licenses(workspace_id);
create index if not exists appsumo_licenses_prev_idx on public.appsumo_licenses(prev_license_key);
alter table public.appsumo_licenses enable row level security;
drop policy if exists appsumo_licenses_member_read on public.appsumo_licenses;
create policy appsumo_licenses_member_read on public.appsumo_licenses for select using (workspace_id is not null and public.is_workspace_member(workspace_id));
grant all on public.appsumo_licenses to service_role;
grant select on public.appsumo_licenses to authenticated;

-- Applies one webhook event atomically, only when it is not older than the last
-- event applied to that key: (created_at, rank) must be >= the saved pair.
-- Returns true when the row changed or was created.
create or replace function public.appsumo_apply_event(
  p_license_key text, p_status text, p_tier integer, p_event text,
  p_created_at bigint, p_rank integer, p_prev text, p_test boolean
) returns boolean
language plpgsql security definer set search_path = public as $$
declare changed integer;
begin
  insert into public.appsumo_licenses as l (license_key, status, tier, last_event, last_event_created_at, last_event_rank, prev_license_key, test)
  values (p_license_key, p_status, p_tier, p_event, p_created_at, p_rank, p_prev, p_test)
  on conflict (license_key) do update
    set status = excluded.status,
        tier = excluded.tier,
        last_event = excluded.last_event,
        last_event_created_at = excluded.last_event_created_at,
        last_event_rank = excluded.last_event_rank,
        prev_license_key = coalesce(excluded.prev_license_key, l.prev_license_key),
        updated_at = now()
    where l.last_event_created_at is null
       or l.last_event_created_at < excluded.last_event_created_at
       or (l.last_event_created_at = excluded.last_event_created_at and l.last_event_rank <= excluded.last_event_rank);
  get diagnostics changed = row_count;
  return changed > 0;
end $$;
revoke all on function public.appsumo_apply_event(text, text, integer, text, bigint, integer, text, boolean) from public, anon, authenticated;
grant execute on function public.appsumo_apply_event(text, text, integer, text, bigint, integer, text, boolean) to service_role;
