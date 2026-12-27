-- Adds one transcribed piece to a live recording. Several pieces may finish
-- transcribing at the same moment, so the row is locked while it is merged:
-- nothing is lost, and a piece sent twice is stored once.
create or replace function public.append_capture_segments(
  target_capture uuid,
  target_workspace uuid,
  piece_key text,
  new_segments jsonb,
  piece_engine text,
  piece_language text default null,
  audio_expiry timestamptz default null
) returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  row_now record;
  merged jsonb;
begin
  select segments, metadata into row_now
    from public.captures
    where id = target_capture and workspace_id = target_workspace
    for update;
  if not found then return false; end if;
  if coalesce(row_now.metadata -> 'received', '[]'::jsonb) ? piece_key then return false; end if;

  select coalesce(jsonb_agg(s order by coalesce((s ->> 'start_ms')::numeric, 0), n), '[]'::jsonb) into merged
    from jsonb_array_elements(coalesce(row_now.segments, '[]'::jsonb) || coalesce(new_segments, '[]'::jsonb)) with ordinality as t(s, n);

  update public.captures set
    segments = merged,
    content = (select coalesce(string_agg(s ->> 'text', ' ' order by n), '') from jsonb_array_elements(merged) with ordinality as t(s, n)),
    language = coalesce(piece_language, language),
    metadata = coalesce(row_now.metadata, '{}'::jsonb)
      || jsonb_build_object('received', coalesce(row_now.metadata -> 'received', '[]'::jsonb) || to_jsonb(piece_key), 'engine', piece_engine),
    audio_expires_at = coalesce(audio_expiry, audio_expires_at)
  where id = target_capture;
  return true;
end;
$$;

revoke all on function public.append_capture_segments(uuid, uuid, text, jsonb, text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.append_capture_segments(uuid, uuid, text, jsonb, text, text, timestamptz) to service_role;
