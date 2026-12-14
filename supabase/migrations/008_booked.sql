-- Booked: a personal booking page built from the owner's real calendar
-- availability. Public visitors never read these tables directly; the server
-- (service role) serves only the public fields.
create table if not exists public.booking_pages (
  user_id uuid primary key references auth.users(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9][a-z0-9-]{2,30}$'),
  title text,
  intro text,
  durations integer[] not null default '{30}',
  buffer_minutes integer not null default 10 check (buffer_minutes between 0 and 120),
  min_notice_hours integer not null default 4 check (min_notice_hours between 0 and 336),
  horizon_days integer not null default 14 check (horizon_days between 1 and 60),
  -- {"mon":[["09:00","17:00"]], ...} in the owner's time zone
  hours jsonb not null default '{"mon":[["09:00","17:00"]],"tue":[["09:00","17:00"]],"wed":[["09:00","17:00"]],"thu":[["09:00","17:00"]],"fri":[["09:00","17:00"]]}'::jsonb,
  timezone text not null default 'UTC',
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  start_at timestamptz not null,
  end_at timestamptz not null,
  guest_name text not null,
  guest_email text not null,
  note text,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  provider text,
  event_id text,
  created_at timestamptz not null default now()
);
create index if not exists bookings_owner_start_idx on public.bookings(owner_id, start_at);
-- One confirmed booking per owner per start time.
create unique index if not exists bookings_owner_slot_uidx on public.bookings(owner_id, start_at) where status = 'confirmed';

alter table public.booking_pages enable row level security;
alter table public.bookings enable row level security;
drop policy if exists booking_pages_self_read on public.booking_pages;
create policy booking_pages_self_read on public.booking_pages for select using (user_id = auth.uid());
drop policy if exists bookings_owner_read on public.bookings;
create policy bookings_owner_read on public.bookings for select using (owner_id = auth.uid());

grant all on public.booking_pages, public.bookings to service_role;
grant select on public.booking_pages, public.bookings to authenticated;
