-- Newer Supabase projects don't grant table privileges to API roles by
-- default. The server uses service_role; signed-in clients get table access
-- that row-level security then narrows to their own workspaces. anon gets
-- nothing.
grant usage on schema public to service_role, authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

grant select, insert, update, delete on
  public.captures, public.capture_chunks, public.entities, public.capture_entities,
  public.memories, public.tasks, public.reminders, public.action_plans,
  public.conversations, public.messages, public.vocabulary
to authenticated;
grant select on
  public.workspaces, public.workspace_members, public.devices, public.actions,
  public.integrations, public.subscriptions, public.usage_counters,
  public.usage_events, public.audit_log
to authenticated;
grant select, update on public.profiles to authenticated;
grant update on public.workspaces to authenticated;
grant execute on function public.search_memory(uuid, text, vector, integer, text[], timestamptz) to authenticated;
grant execute on function public.is_workspace_member(uuid), public.is_workspace_admin(uuid) to authenticated;
revoke execute on function public.consume_usage(uuid, text, date, numeric, numeric) from authenticated, anon;

alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
