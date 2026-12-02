# ResolveX

**Speak it. Remember it. Get it done.** — a voice-first AI work assistant by Resolutex.

ResolveX combines four capabilities in one product, on one account and one memory:

| Capability | What it does | Where |
| --- | --- | --- |
| **Dictation** | Hold Right ⌥ (or a shortcut), speak, polished text is inserted at the cursor in any app. Fillers, spoken punctuation, “scratch that”, vocabulary handled on device. Voice edits of selected text (“make this shorter”). | Mac app · web pad |
| **Memory** | Meetings, voice notes, notes and documents become searchable memory: summaries, decisions, commitments, people, projects, dates — each linked to its source. Grounded Q&A with citations. | Web + Mac |
| **Contextual assistance** | Ask about selected text or an explicitly shared screenshot, combined with memory. Visible indicators, nothing captured in the background. | Mac panel · web Ask |
| **Actions** | “Summarise today’s meeting, draft a follow-up and remind me Friday” → a plan of steps (proposed → approved → running → done/failed), executed exactly once through the user’s own Gmail / Calendar / Outlook / Slack / Todoist. | Web + Mac |
| **Smart Paste** | Reshape the clipboard for the target app (tables → Markdown/Slack/CSV, JSON, lists, case…) locally; reword/email/translate/spoken instructions via one cloud call. | Mac palette · web tool |
| **Meetings** | Records Zoom / Meet / Teams / Webex calls from the device (mic + system audio as separate channels — no bot). Detects calls and *offers* to record. Live in-call help ("What should I say?"). Imports Zoom and Google Meet cloud transcripts. | Mac · web · iPhone |
| **MCP** | `/api/mcp` lets the user's own AI (Claude Code, Claude Desktop, Cursor, VS Code) search their memory and add tasks/reminders with a personal token. | Any MCP client |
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

## Quick start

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
