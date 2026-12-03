# Production setup

Everything below is configuration, not code. Items marked **required** block a feature until done.

> **Rotate the secrets shared in chat.** The OpenRouter key, Supabase secret key, database password and Composio key were pasted into a conversation. They're only in `.env.local` (git-ignored), but you should rotate them in each dashboard and update `.env.local` and Vercel.

## 1. Supabase (project `bbpizbvauhyuwqrvbqnk`)

Already done: schema applied (`npm run db:migrate`, migrations 001–004), private `captures` storage bucket, RLS, grants.

Dashboard → **Authentication → URL configuration** (required):
- Site URL: `https://www.getresolvex.com`
- Redirect URLs: `https://www.getresolvex.com/auth/callback`, `http://localhost:3000/auth/callback`

**Authentication → SMTP** (required for real users): Supabase's built-in mailer is rate-limited to a few emails/hour. Configure custom SMTP (e.g. Resend SMTP) so confirmation and magic-link emails arrive.

**Google sign-in** (optional): enable the Google provider with an OAuth client, then set `NEXT_PUBLIC_GOOGLE_AUTH=1`.

## 2. OpenRouter (required)

`OPENROUTER_API_KEY`. Set a monthly budget limit on the key in the OpenRouter dashboard as a hard backstop to in-app metering. Model choices are env vars (see `.env.example`).

## 3. Composio (required for actions)

`COMPOSIO_API_KEY` is set. Connections use Composio-managed OAuth by default, which works in production too and needs no Google verification on your side (consent screens show “Composio”). Optionally, later, create **your own auth configs** (your Google Cloud / Microsoft / Slack OAuth apps) for `gmail`, `googlecalendar`, `outlook`, `slack`, `todoist` so users see “ResolveX” on consent screens. Request the narrowest scopes:
- Gmail: `gmail.send`, `gmail.compose` (no read access needed).
- Google Calendar: `calendar.events`.
Google requires app verification for sensitive scopes before going public.

## 4. Dodo Payments (required for Pro)

1. Put `DODO_PAYMENTS_API_KEY` in `.env.local` (`DODO_PAYMENTS_ENVIRONMENT=test_mode` first).
2. `npm run dodo:setup` → idempotently creates “ResolveX Pro” ($19/month), “ResolveX Pro (yearly)” ($180/year) and “ResolveX Founding Lifetime” ($249 one-time) and prints `DODO_PAYMENTS_PRO_PRODUCT_ID`, `DODO_PAYMENTS_PRO_YEARLY_PRODUCT_ID` and `DODO_PAYMENTS_LIFETIME_PRODUCT_ID`. Yearly and lifetime only appear in the app once their IDs are set. `LIFETIME_SEAT_CAP` (default 500) caps founding seats; checkout refuses once sold out.
3. Dodo dashboard → Webhooks → add `https://www.getresolvex.com/api/billing/webhook` (events: `subscription.*`, `payment.succeeded`, `payment.failed`, `refund.succeeded` — a refunded lifetime purchase drops the workspace back to Free or Pro) → copy the signing secret to `DODO_PAYMENTS_WEBHOOK_KEY`.
4. Test a checkout end-to-end in test mode (upgrade from Plan & usage). The return page also syncs the subscription directly, so it works before the webhook is set up — but never shows success unless Dodo reports the subscription active.
5. Repeat with live keys and `DODO_PAYMENTS_ENVIRONMENT=live_mode`.

Until the product id is set, the app shows “Paid plans aren’t open yet” instead of a broken checkout.

## 5. Email (reminders)

`RESEND_API_KEY`, `RESEND_FROM_EMAIL` (verified domain). Without it, reminders still appear as desktop/web notifications; emailed fallbacks are skipped.

## 5b. Reminder push (Android app and browsers)

- `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (generate once with `npx web-push generate-vapid-keys`; rotating them silently breaks every existing subscription). Set them in Vercel for Production.
- Migration `006_push_subscriptions.sql` adds the table and enables `pg_cron` + `pg_net`.
- After the deploy that ships `/api/cron/reminders`, run `npm run push:schedule` once. It stores `CRON_SECRET` in Supabase Vault and schedules a per-minute pg_cron job that calls the route (Vercel Hobby cron is daily only). `npm run push:schedule -- --off` removes it. Check runs with `select * from cron.job_run_details order by start_time desc limit 5;`.
- People turn it on in Settings → General (or from the one-time prompt after their first reminder). In the Android app, Chrome's notification delegation shows the push as a ResolveX notification with `drawable/ic_notification`.

## 6. Vercel

- Add every variable from `.env.example` to the project (Production + Preview).
- `CRON_SECRET` is required; `vercel.json` schedules `/api/cron/maintenance` once a day (works on the Vercel Hobby plan). It can also be called by any scheduler with `Authorization: Bearer $CRON_SECRET`.
- `DATA_ENCRYPTION_KEY`: 32+ random bytes (hex). Don't change it while desktop sign-ins are in flight.
- Functions using `after()` (meeting processing) need `maxDuration` up to 300 s → Vercel Pro.
- Request body limit is 4.5 MB; clients already split audio into ≤ 3 MB pieces.

## 7. macOS app distribution

```bash
cd desktop
npm install && node node_modules/electron/install.js
npm run dist:mac
```
For public distribution you need an Apple Developer ID:
- `CSC_LINK` / `CSC_KEY_PASSWORD` (Developer ID Application certificate) and `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` for notarization (add `"notarize": true` under `build.mac`).
- Add `build/icon.icns` (1024 px source) — the dock currently uses a generated icon.
- Host the DMG (GitHub Releases, S3/R2) and set `NEXT_PUBLIC_MAC_DOWNLOAD_URL`; the download page switches from “being prepared” to a real button.
- Set the production server: the app defaults to `https://www.getresolvex.com` (override with `RESOLVEX_API_URL`).

User-facing permissions (prompted in-app): Microphone (dictation), Accessibility (paste at cursor, read selection on request, push-to-talk key), Screen & System Audio Recording (optional: screen help, meeting audio).

## 8. iPhone app

- Open `ios/ResolveX/ResolveX.xcodeproj`, set your Team under Signing, and run. Debug builds talk to `http://localhost:3000` (override with the `RESOLVEX_API_URL` scheme environment variable); Release builds use `https://www.getresolvex.com`.
- For TestFlight/App Store: App Store Connect record for `com.resolutex.resolvex`, privacy nutrition labels (audio, user content), and the microphone usage string (already set).

## 9. Meeting imports and MCP

- In Composio, enable auth configs for `zoom` (scopes: `cloud_recording:read`, `meeting:read`) and `googlemeet` (Meet API read scopes) — Composio-managed auth works for testing.
- MCP needs nothing extra: users create a token in Settings → Devices and paste the generated config into their AI tool.

## 10. Windows (next)

`npm run dist:win` builds an NSIS installer. Insertion uses SendKeys; frontmost-app detection is basic; system audio loopback is supported by Chromium on Windows. Needs a code-signing certificate and QA before release.
