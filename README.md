# ResolveX

[![As seen on Open Source Alternatives](https://www.opensourcealternatives.to/badge-osa.svg)](https://www.opensourcealternatives.to)

**Speak it. Remember it. Get it done.** A voice-first AI work assistant by Resolutex.

ResolveX turns what you say, hear and promise into finished work: dictation in any app, meeting notes without a bot, memory you can ask, follow-ups that send themselves after you approve, every reply you owe found in your inbox, a booking page from your real calendar, and your memory inside Claude, Cursor, Zapier and n8n.

This is the complete source of the ResolveX web app, API, Mac/Windows desktop app, iPhone app and Android wrapper. It's open source under the [AGPL-3.0](LICENSE).

> **Just want to use it?** [ResolveX Cloud](https://www.getresolvex.com) is the same app, hosted and kept up to date for you: one-click Gmail, Outlook and Calendar sign-in, signed desktop and phone apps, daily inbox scans and backups. There's a free plan, and Pro pays for the people who build this.
>
> **Prefer to run it yourself?** Everything below is for you. See [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md).

## Cloud or self-hosted?

| | Self-hosted (this repo) | [ResolveX Cloud](https://www.getresolvex.com/pricing) |
| --- | --- | --- |
| Every feature, no plan limits | ✓ | Free plan, or Pro for full use |
| Your data on your own database | ✓ | Hosted on Supabase, encrypted, exportable any time |
| AI, email and calendar costs | Your own keys (OpenRouter, Composio) | Included |
| Signed Mac, Windows, iPhone and Android apps | Build and sign them yourself | Ready to install |
| Updates, backups, uptime | You | Us |
| Support | GitHub issues | Email, priority for Pro |

## What's inside

| Capability | What it does | Where |
| --- | --- | --- |
| **Dictation** | Hold Right ⌥ (or a shortcut), speak, polished text is inserted at the cursor in any app. Fillers, spoken punctuation, “scratch that”, vocabulary handled on device. Voice edits of selected text (“make this shorter”). | Mac app · web pad |
| **Memory** | Meetings, voice notes, notes and documents become searchable memory: summaries, decisions, commitments, people, projects, dates — each linked to its source. Grounded Q&A with citations. | Web + Mac |
| **Contextual assistance** | Ask about selected text or an explicitly shared screenshot, combined with memory. Visible indicators, nothing captured in the background. | Mac panel · web Ask |
| **Actions** | “Summarise today’s meeting, draft a follow-up and remind me Friday” → a plan of steps (proposed → approved → running → done/failed), executed exactly once through the user’s own Gmail / Calendar / Outlook / Slack / Todoist. | Web + Mac |
| **Smart Paste** | Reshape the clipboard for the target app (tables → Markdown/Slack/CSV, JSON, lists, case…) locally; reword/email/translate/spoken instructions via one cloud call. | Mac palette · web tool |
| **Meetings** | Records Zoom / Meet / Teams / Webex calls from the device (mic + system audio as separate channels — no bot). Detects calls and *offers* to record. Live in-call help ("What should I say?"). Imports Zoom and Google Meet cloud transcripts. | Mac · web · iPhone |
| **Inbox Closer** | Finds every reply you owe and everyone who owes you one in Gmail or Outlook, drafts the reply in your voice with facts from your meetings, sends only on approval. A standalone IMAP edition lives in [open-source/inbox-closer](open-source/inbox-closer). | Web · iPhone · desktop |
| **Booked** | A booking page (`/book/<handle>`) built from real Google Calendar or Outlook free/busy. Invites with a video link go to both calendars; drafts offer the link automatically. | Web · iPhone |
| **Linked** | `/api/mcp` lets your own AI (Claude Code, Claude Desktop, Cursor, VS Code) search memory, list inbox loops, draft replies and add tasks. Signed HMAC webhooks send tasks, decisions, meeting summaries, inbox loops and bookings to Zapier, Make or n8n. | Any MCP client · webhooks |
| **Private overlay** | Optional: hides ResolveX's own panels from screen sharing (like presenter notes). Never hides recording from the user; consent rules unchanged. | Mac |

## Repository layout

```
src/app/(site)        Marketing site (home, features/*, pricing, integrations, download, trust & legal)
src/app/(auth)        Sign in / sign up / password reset
src/app/app/*         Signed-in workspace (Today, Ask, Record, Dictate, Memory, Tasks & actions, People, Integrations, Plan & usage, Settings)
src/app/onboarding    First-run setup incl. a live dictation test
src/app/link          Desktop device approval
src/app/api/*         Backend (route handlers) — see docs/ARCHITECTURE.md
src/lib/text/*        On-device text engine (shared with the desktop app): clean-up, Smart Paste, dates, intent routing, chunking
src/lib/ai/*          OpenRouter client, voice, assistant
src/lib/memory/*      Ingestion (chunk + embed + extract) and hybrid search
src/lib/actions/*     Planner and exactly-once executor
src/lib/server/*      Auth context (session or device token), metering, analytics, crypto
supabase/migrations   Schema (multi-tenant, RLS on every table)
desktop/              Electron app (macOS first, Windows-ready)
ios/ResolveX/         Native SwiftUI iPhone app (record, memory, Ask, tasks, reminders)
tests/                Unit + integration tests
```

## Quick start (development)

```bash
npm install
cp .env.example .env.local     # fill in values (see docs/SETUP.md)
npm run db:migrate             # applies supabase/migrations once each
npm run dev                    # http://localhost:3000
```

Desktop app (talks to your local server in dev):

```bash
cd desktop && npm install && node node_modules/electron/install.js
npm run dev
```

iPhone app (simulator, talks to `http://localhost:3000` in Debug):

```bash
open ios/ResolveX/ResolveX.xcodeproj   # or:
xcodebuild -project ios/ResolveX/ResolveX.xcodeproj -scheme ResolveX -destination 'platform=iOS Simulator,name=iPhone 17' build
```

## Verification

```bash
npm run lint && npx tsc --noEmit
npm test                       # unit tests (text engine, dates/time zones, plans)
npm run test:integration       # needs `npm run dev` running; uses the real Supabase project
npm run build
cd desktop && npm run smoke    # launches the desktop app headless-ish and prints status
```

## Docs

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — system design, AI efficiency, tenancy, action lifecycle
- [docs/SETUP.md](docs/SETUP.md) — every credential and dashboard setting needed for production
- [docs/LIMITATIONS.md](docs/LIMITATIONS.md) — what is not done yet, honestly
- [docs/METRICS.md](docs/METRICS.md) — SQL for activation, retention, outcomes and cost per customer
- [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md) — run your own copy with no billing or limits

## License and trademarks

The code is licensed under the [GNU AGPL-3.0](LICENSE). You can use, change and self-host it freely. If you run a modified version as a service for others, you must publish your changes under the same license.

"ResolveX", "Resolutex" and the ResolveX logo are trademarks of Resolutex. If you publish a fork or host it for others, please give it your own name and logo.
