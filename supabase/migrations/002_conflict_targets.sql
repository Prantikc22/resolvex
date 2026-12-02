-- Upserts (ON CONFLICT) need non-partial unique indexes. NULLs stay distinct,
-- so rows without a dedupe key / client id are unaffected.
drop index if exists public.memories_dedupe_idx;
create unique index if not exists memories_dedupe_key on public.memories(workspace_id, dedupe_key);
drop index if exists public.tasks_dedupe_idx;
create unique index if not exists tasks_dedupe_key on public.tasks(workspace_id, dedupe_key);
drop index if exists public.captures_client_id_idx;
create unique index if not exists captures_client_key on public.captures(workspace_id, client_id);
