# Architecture

## Components

```
 ┌──────────── macOS app (Electron) ─────────────┐      ┌──────── Web app (Next.js 16) ────────┐
 │ global shortcuts · push-to-talk (uiohook)      │      │ marketing site · workspace UI        │
 │ HUD · Smart Paste palette · Ask panel          │      │ recorder (mic / tab audio) · Whisper │
 │ audio engine (mic + system loopback channels)  │      │   in a Web Worker (optional)         │
 │ on-device Whisper (ONNX, native)               │      │ IndexedDB upload queue               │
 │ durable on-disk upload queue                   │      └───────────────┬──────────────────────┘
 └───────────────┬────────────────────────────────┘                      │ cookie session
                 │ Bearer rxd_… device token                            │
                 ▼                                                       ▼
          ┌────────────────────── API route handlers (src/app/api) ───────────────────────┐
          │ requireContext → workspace-scoped service client · metering · analytics       │
          └───┬──────────────┬─────────────────┬──────────────────┬───────────────────────┘
              ▼              ▼                 ▼                  ▼
        Supabase        OpenRouter          Composio          Dodo Payments
   Postgres+pgvector   audio/text/vision   user OAuth +      checkout · webhooks ·
   Auth · Storage      embeddings          tool execution    customer portal
```

## Multi-tenancy

- `workspaces` + `workspace_members` from day one. Every user gets a personal workspace on signup (trigger `handle_new_user`); team workspaces use the same model (`POST /api/workspaces`).
- **Every** user-data table has `workspace_id` and row-level security (`is_workspace_member`). Clients get read access through RLS; state-changing tables (`actions`, `usage_counters`, `subscriptions`, `integrations`) are read-only to clients and change only through the server.
- The API uses the service role but **always** scopes queries by `ctx.workspaceId`; `tests/integration.test.ts` verifies isolation through both the API and direct RLS access.
- Plans, limits (with per-workspace overrides in `workspaces.settings.limits`), subscriptions and Composio connections are per workspace (Composio entity id `rx_<workspace>_<user>`).

## Authentication

- Web: Supabase Auth (email+password, magic link, optional Google). `src/proxy.ts` refreshes the session and guards `/app`, `/onboarding`, `/link`.
- Desktop: device authorization flow. App → `POST /api/devices/link` (code + poll secret) → user approves at `/link?code=…` while signed in → app polls and receives a random `rxd_` token once (sealed with AES-GCM while waiting). Only the SHA-256 hash is stored; tokens are revocable in Settings → Devices and stored on the Mac with `safeStorage` (Keychain).

## AI efficiency — what runs where

| Work | Where | Cost |
| --- | --- | --- |
| Filler removal, spoken punctuation, “scratch that”, vocabulary, capitalisation | device (`src/lib/text/cleanup.ts`, bundled into desktop) | 0 |
| Smart Paste structure (tables, CSV, JSON, lists, case, dedupe, extract) | device | 0 |
| Dates/times (“Friday 3pm”) in the user’s time zone | device (chrono-node) | 0 |
| Simple commands (“remind me…”, “add a task…”) | local intent router → proposal, no model | 0 |
| Speech recognition | on-device Whisper (desktop native / browser worker) **or** one audio call (`gemini-3.5-flash-lite`) | ≈$0.0002 per minute |
| Writing styles (polished/concise/professional), Smart Paste language transforms | one fast text call, reasoning disabled | tiny |
| Memory search | Postgres full-text + pgvector, fused in SQL; one cheap embedding per query | ≈0 |
| “Nothing found” | answered without a model call when retrieval is empty | 0 |
| Meeting intelligence | **one** structured extraction call per capture (map-reduce only beyond ~120k chars) | low |
| Q&A, contextual help, plans | one call each with only the top retrieved evidence | low |

On low-powered machines the app recommends cloud recognition (`asr.capability()` / `localCapability()`), so dictation stays fast.

Models are environment-configurable (`AI_MODEL_FAST`, `AI_MODEL_SMART`, `AI_MODEL_VISION`, `AI_MODEL_AUDIO`, `AI_MODEL_EMBED`). Every call records tokens and provider cost in `usage_events` (`metric = 'provider_cost'`) for cost-per-customer reporting.

## Metering

`consume_usage()` (SQL, security definer, not callable by clients) atomically reserves usage against the period limit; the API refunds reservations when the provider call fails or an action doesn’t succeed. Metrics: `voice_seconds`, `ai_requests`, `context_requests`, `actions`. Limits live in `src/lib/plans.ts`.

## Memory pipeline

1. Capture created (note, voice note, meeting pieces, document import, upload).
2. Meetings arrive as ~90 s pieces (idempotent by `index:channel`), transcribed as they arrive; the client keeps each piece durably until the server confirms it.
3. `processCapture`: chunk (timestamps + speakers kept) → batch embed → one extraction call → summary, decisions, action items, people, projects, dates, follow-up.
4. People/projects upserted as `entities`; decisions/commitments/dates stored as `memories` with source quote and `status = suggested` (or per user preference); tasks stored as `suggested`, deduplicated by content hash.
5. Retrieval (`search_memory`) returns chunk + memory evidence; answers cite `[n]` and unconfirmed memories are flagged.

Speaker attribution: the Mac app records mic and system audio as separate channels, labelled “You” / “Others”; within a channel the model may label distinct voices (“Voice A”) only when confident, never names.

## Action lifecycle

`proposed → approved → executing → completed | failed` (+ `cancelled`). Drafts and summaries are prepared content (`completed`, labelled “Draft · not sent”). Approval flips to `approved`; the executor claims with a conditional update `approved → executing`, so double clicks and retries can’t run twice. External effects go through Composio tools (`GMAIL_SEND_EMAIL`, `GMAIL_CREATE_EMAIL_DRAFT`, `GOOGLECALENDAR_CREATE_EVENT`, `OUTLOOK_SEND_EMAIL`, `OUTLOOK_CALENDAR_CREATE_EVENT`, `SLACK_SEND_MESSAGE`, `TODOIST_CREATE_TASK`). Fixable input problems (missing recipient/time, app not connected) return the step to `proposed` with the reason; provider failures are `failed` with an honest message (“may or may not have gone through — check before retrying”). Everything is in `audit_log`.

## Meetings across platforms

- **Mac app**: records mic and system audio (Chromium loopback) as separate channels in 45 s pieces; `desktop/src/meetings.js` polls window titles every 12 s (System Events) to detect Zoom, Teams, Webex, Slack huddles, FaceTime and Google Meet tabs and shows a notification that *offers* to record. Nothing records until the user starts it and confirms consent.
- **Web**: mic, optionally plus a browser tab's audio (Meet/Zoom/Teams on the web).
- **iPhone**: mic recording with background audio mode, durable on-disk piece queue.
- **Imports**: `src/lib/integrations/meetings.ts` lists recent Zoom cloud recordings / Google Meet conference records via the user's Composio connection and imports transcripts (VTT / transcript entries with participant names). Teams import is planned.
- **Live help**: `/api/assistant` accepts `meetingCaptureId`; the last ~120 transcript segments are added as context. Desktop flushes the latest audio piece before asking.

## Live meeting help
`POST /api/captures/:id/live` finds the latest question someone else asked (locally, `src/lib/text/live.ts` — no AI call when there's no new question), then runs one keyword memory search and one fast-model call that returns 2–3 suggested replies plus cited facts. Metered as `context_requests`, refunded on failure. The web recorder polls every 12s; the Mac app every 15s and shows a non-focusable coach window (privacy-protected when Private overlay is on).

## Plans and lifetime
Plans: `free`, `pro` (monthly or yearly — same limits) and `lifetime` (one-time purchase, half of Pro's monthly allowances, resetting each calendar month). Lifetime purchases are recorded in `purchases` (unique provider payment id → idempotent grants from both the webhook and return-page verification). Subscription syncs never downgrade a workspace with a paid lifetime purchase.

## MCP server

`POST /api/mcp` implements MCP over Streamable HTTP (JSON responses): `initialize`, `tools/list`, `tools/call`, `ping`. Tools: `search_memory`, `list_recent_meetings`, `get_capture`, `list_tasks`, `create_task`, `create_reminder`, `save_memory`. Auth uses personal tokens (`devices` rows with `platform = 'mcp'`, created in Settings → Devices, hash-only storage, revocable). Reasoning happens in the user's AI, so ResolveX cost per call is ~one embedding.

## Private overlay

Desktop setting `privateOverlay` calls `BrowserWindow.setContentProtection(true)` on the HUD, Smart Paste, Ask and main windows, excluding them from most screen captures. It does not affect recording indicators shown to the user, and meeting recording still requires a consent confirmation.

## Reliability

- Recording pieces persist (IndexedDB on web, files on desktop) until acknowledged; uploads retry with backoff, stop on 402/401 and tell the user.
- `finish` refuses to summarise until all expected pieces arrived.
- Cron (`/api/cron/maintenance`, daily 08:00 UTC) sends one digest email of reminders no device delivered, purges audio past retention, expires link codes and flags stalled uploads. On-time reminders: Web Push from `/api/cron/reminders` (every minute via Supabase pg_cron → pg_net) to every browser / Android install that turned it on; iPhone local notifications re-synced on launch, foreground and after changes; the Mac app and open web tabs (`/api/reminders/due`, which leaves a 90 s head start to push for people who have it).
- Reminders are delivered once (atomic claim), as desktop/web notifications or email.
