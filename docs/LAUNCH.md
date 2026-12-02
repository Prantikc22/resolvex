# Launch checklist

Status as of 2 December 2026. Brand: new diamond mark, blue on white. ✅ done in the codebase · 🔲 needs you (an account, a secret or a decision only you can make).

## 1. Web app & site (getresolvex.com)
- ✅ Production build passes (208 pages), lint, unit (24) and integration (7) tests pass.
- ✅ SEO: sitemap, llms.txt, structured data, 17 guides, 35 app pages, 34 language pages, 22 comparisons built from competitors' sitemap keywords.
- ✅ Real product demo video at `/videos/resolvex-demo.mp4` (re-shoot with `scripts/demo-video/`).
- 🔲 **Deploy.** getresolvex.com still serves the old customer-support site. Deploy this repo to the Vercel project in `.vercel/` and make sure `www.getresolvex.com` points at it (apex → www redirect).
- 🔲 **Copy env vars to Vercel** (Production): everything in `.env.example`. Use the production values; never paste them into code.
- ✅ **Cron is daily** (08:00 UTC), so it works on Vercel Hobby. Reminders still arrive on time through the iPhone app, the Mac app and open web tabs; the daily run emails a digest of any reminder no device showed.
- 🔲 **Supabase Auth → URL configuration:** Site URL `https://www.getresolvex.com`; redirect URLs `https://www.getresolvex.com/auth/callback`. Set custom SMTP (e.g. Resend) so sign-up emails don't hit Supabase's low default rate limit.
- 🔲 **Rotate the secrets that were pasted into chat** (OpenRouter, Supabase secret key + DB password, Composio). Update `.env.local` and Vercel.
- 🔲 After deploying: check that `https://www.getresolvex.com/sitemap.xml` lists the new pages, then submit it in Google Search Console and Bing Webmaster Tools.

## 2. Payments (Dodo)
- ✅ Monthly $19, yearly $180, Founding Lifetime $249 (500 seats); checkout, webhooks, refunds, billing page.
- 🔲 Add `DODO_PAYMENTS_API_KEY` (test mode first) → `npm run dodo:setup` → put the three printed product IDs in env.
- 🔲 Dodo dashboard → Webhooks → `https://www.getresolvex.com/api/billing/webhook` (events `subscription.*`, `payment.succeeded`, `payment.failed`, `refund.succeeded`) → `DODO_PAYMENTS_WEBHOOK_KEY`.
- 🔲 Make one real test-mode purchase of each plan, then switch to live mode.

## 3. Integrations (Composio)
- ✅ Works today with **Composio-managed auth**: Composio's own, already-verified OAuth apps. No Google verification needed on your side. Users see "Composio" on the Google/Microsoft/Slack consent screen.
- Optional, later: to show "ResolveX" on consent screens (more trust, your own rate limits), create your own OAuth apps and add them as custom auth configs in Composio. Only then does Google require OAuth verification for Gmail/Calendar scopes, which takes days to weeks.

## 4. Mac app
- ✅ App icon, hardened runtime, entitlements, notarization config, DMGs for Apple silicon + Intel.
- ✅ Unsigned test build packaged and launched cleanly (`npm run dist:mac:local` in `desktop/`).
- Why not the Mac App Store: global push-to-talk, pasting via Accessibility and System Events aren't allowed in the App Store sandbox. Ship a notarized DMG (same as Wispr Flow, Granola, Raycast).
- 🔲 Create a **Developer ID Application** certificate (developer.apple.com → Certificates) and install it. You currently only have an *Apple Development* certificate.
- 🔲 Create an App Store Connect API key (Users and Access → Integrations) for notarization. Then in a terminal:
  ```
  export APPLE_API_KEY=~/keys/AuthKey_XXXX.p8 APPLE_API_KEY_ID=XXXX APPLE_API_ISSUER=xxxxxxxx-...
  cd desktop && npm run release:mac
  ```
- 🔲 Upload the two DMGs (e.g. Vercel Blob, S3 or GitHub Releases) and set `NEXT_PUBLIC_MAC_DOWNLOAD_URL`.

## 4b. Windows app (.exe)
- ✅ Installer builds on this Mac: `cd desktop && npm run dist:win` → `dist/ResolveX-Setup-2.0.0.exe` (x64, per-user install, Start menu + desktop shortcut).
- ✅ Windows paths in the app: Right Alt push-to-talk, Ctrl+V paste via SendKeys, active-window detection, meeting detection for Zoom/Teams/Meet/Slack/Webex windows, on-device Whisper, private overlay (Windows 10 2004+).
- ⚠️ Not yet run on a real Windows PC — install it on one Windows 10/11 machine and try dictation, a meeting and sign-in before publishing.
- 🔲 Code signing: without it Windows SmartScreen warns "unknown publisher". Cheapest route: Azure Trusted Signing (~$10/month), then add it to electron-builder's `win.azureSignOptions`.
- 🔲 Upload the .exe and set `NEXT_PUBLIC_WINDOWS_DOWNLOAD_URL`.

## 5. iPhone app
- ✅ App icon, privacy manifest, export-compliance flag, in-app account deletion, team ID set, release build compiles.
- ✅ Listing copy, keywords, privacy labels and review notes: `ios/AppStore.md`.
- 🔲 Apple Developer Program membership must be active for team `JFYUNPMRD4`. Archiving failed because no App Store provisioning profile exists yet.
- 🔲 developer.apple.com → Identifiers → register `com.resolutex.resolvex`. App Store Connect → My Apps → + New App with that bundle ID.
- 🔲 Xcode → open `ios/ResolveX/ResolveX.xcodeproj` → Product → Archive → Distribute App → App Store Connect. (Xcode creates the distribution profile.)
- 🔲 Create a **reviewer demo account** on production and put it in the review notes.
- 🔲 Take 6.9" screenshots in the simulator signed in to that demo account, fill in the listing, submit for review.

## 5b. Android app
- ✅ Trusted Web Activity in `android/`: the full ResolveX app (record, ask, memory, tasks, approvals) full-screen with its own icon and splash. Debug APK and release bundle both build (`./gradlew assembleDebug bundleRelease`).
- ✅ `/.well-known/assetlinks.json` served by the site from `ANDROID_SHA256_CERT_FINGERPRINTS`.
- ⚠️ Not yet run on a device (no emulator here). `adb install app/build/outputs/apk/debug/app-debug.apk` on any Android phone to try it.
- 🔲 Google Play developer account ($25 once) → follow `android/PlayStore.md` (upload key, AAB, fingerprints, listing, data-safety form).
- 🔲 Set `NEXT_PUBLIC_ANDROID_APP_URL` and `NEXT_PUBLIC_IOS_APP_URL` once the store listings are live.

## 6. After launch — what to watch (see docs/METRICS.md)
Visitor → sign-up → first successful dictation or recording (activation) → week-1 return → free → paid.
