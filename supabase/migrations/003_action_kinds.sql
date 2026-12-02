alter table public.actions drop constraint if exists actions_kind_check;
alter table public.actions add constraint actions_kind_check check (kind in (
  'summarize', 'create_task', 'create_reminder', 'draft_email', 'send_email',
  'save_email_draft', 'create_calendar_event', 'send_slack_message',
  'create_external_task', 'draft_document', 'draft_agenda'
));
