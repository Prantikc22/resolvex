# Self-hosting ResolveX

Run your own copy of ResolveX with every feature and no plan limits. You bring the database, the AI key and (optionally) the email and calendar connections.

> Self-hosting takes about 30 minutes and some ops work over time. If you'd rather not run servers, [ResolveX Cloud](https://www.getresolvex.com) is the same app, hosted, with a free plan.

## What you need

| Service | Why | Required? | Cost to start |
| --- | --- | --- | --- |
| [Supabase](https://supabase.com) (cloud or [self-hosted](https://supabase.com/docs/guides/self-hosting)) | Database, auth, file storage, vector search | Yes | Free tier |
| [OpenRouter](https://openrouter.ai) | AI models (any model it offers; set them in `.env`) | Yes | Pay per use, a few dollars a month for one person |
| [Composio](https://composio.dev) | Gmail, Outlook, Google Calendar, Slack, Todoist sign-in | For Inbox Closer, Booked and actions | Free tier |
| [Resend](https://resend.com) | Reminder and booking emails | Optional | Free tier |
| Node.js 22+ or Docker | To run the app | Yes | — |

Billing (Dodo Payments) is not used in self-hosted mode.

## 1. Database

1. Create a Supabase project. Copy the project URL, the publishable key, the secret key and the database connection string.
2. Authentication → URL configuration: set Site URL to where you'll run ResolveX (for example `http://localhost:3000`) and add `<that URL>/auth/callback` to Redirect URLs.
3. Apply the schema:

```bash
npm install
cp .env.example .env.local     # fill in the Supabase values and DATABASE_URL
npm run db:migrate
```

## 2. Configure

In `.env.local` (or `.env` for Docker):

```bash
NEXT_PUBLIC_SELF_HOSTED=true          # no billing, no limits, "/" opens the app
NEXT_PUBLIC_APP_URL=http://localhost:3000
OPENROUTER_API_KEY=...
COMPOSIO_API_KEY=...                  # optional, for Gmail / Outlook / Calendar
CRON_SECRET=$(openssl rand -hex 32)
DATA_ENCRYPTION_KEY=$(openssl rand -hex 32)
```

Everything else in `.env.example` is optional.

## 3. Run

With Node:

```bash
npm run build
npm start                              # http://localhost:3000
```

With Docker:

```bash
docker compose up -d --build
```

Sign up at `/signup`. The first account gets its own workspace with every feature unlocked.

## 4. Background jobs

ResolveX has three scheduled endpoints. Call them with `Authorization: Bearer $CRON_SECRET` from any scheduler (cron, systemd timer, GitHub Actions, or Supabase pg_cron via `npm run push:schedule` and `npm run inbox:schedule`):

| Endpoint | How often | What it does |
| --- | --- | --- |
| `/api/cron/maintenance` | daily | Clean-up, retention |
| `/api/cron/reminders` | every minute | Sends due reminders |
| `/api/cron/inbox-closer` | every 10 minutes | Daily inbox scans |

Example crontab:

```cron
* * * * *    curl -fsS -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/reminders
*/10 * * * * curl -fsS -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/inbox-closer
0 8 * * *    curl -fsS -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/maintenance
```

## 5. Apps

- **Desktop (Mac/Windows):** `cd desktop && npm install && RESOLVEX_API_URL=https://your-host npm run dev`. For a distributable build, see `docs/SETUP.md` (signing needs your own Apple/Windows certificates).
- **iPhone:** open `ios/ResolveX/ResolveX.xcodeproj`, set your Team, and point `RESOLVEX_API_URL` at your server.
- **Android:** the web app works as an installable PWA from your browser.

## Just the inbox?

[open-source/inbox-closer](../open-source/inbox-closer) is a single small Node app that finds the replies you owe over IMAP and saves drafts. No Supabase needed: `docker compose up` and you're done.

## Updating

```bash
git pull
npm install
npm run db:migrate
npm run build && npm start
```

## Help

Open an issue on GitHub. ResolveX Cloud customers get email support at hello@resolutex.com.
