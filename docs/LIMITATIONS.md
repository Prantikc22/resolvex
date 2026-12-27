# Known limitations (honest status)

Verified working in development against the real services (Supabase, OpenRouter, Composio): sign-up/sign-in, personal workspace provisioning, desktop device pairing, cloud dictation with clean-up and styles, on-device Whisper (desktop), meeting/notes ingestion with decisions/tasks/people, grounded Q&A with citations and honest “not found”, contextual drafting from selected text, action planning, exactly-once approval of reminders/tasks, server-side limit enforcement, tenant isolation (API + RLS), Composio OAuth link creation.

Not yet verified end-to-end / not done:

1. **Payments** — Dodo is integrated (checkout, verified webhooks, portal, status sync, billing history) but no API key was provided, so checkout hasn't been run. See SETUP §4.
2. **Sending via Gmail/Outlook/Slack/Calendar** — executors are implemented against the verified Composio tool schemas, but no account was connected during development, so a real send hasn't been executed. Connect an account and approve a test email to yourself first.
3. **Mac distribution** — the app runs from source (`npm run dev`, smoke-tested). A signed, notarised DMG and an `.icns` icon still need an Apple Developer account.
4. **macOS system audio** — uses Chromium's loopback capture via `getDisplayMedia`; it requires Screen & System Audio Recording permission and a recent macOS. If unavailable, ResolveX records the mic only and says so. Test on your target macOS versions.
5. **Push-to-talk** needs Accessibility/Input Monitoring for the key hook; without it the toggle shortcut (⌥Space) works.
6. **Text insertion** uses the clipboard + ⌘V. Secure input fields (passwords) block it by design; a few apps with custom paste handling may need a manual paste (the text stays on the clipboard if Accessibility is missing).
7. **Languages** — English validated. Other languages work through cloud recognition but haven't been evaluated; on-device multilingual uses Whisper base/small.
8. **Speaker diarisation** within the “Others” channel is model-estimated and labelled as such.
9. **Integrations listed as “Planned”** (Microsoft Teams transcript import, Notion, Google Docs/Drive, Linear, Asana, HubSpot) are not connectable yet, and are labelled that way.
10. **Team workspaces** can be created, but inviting members isn't built yet (out of initial scope).
11. **Mobile** — the web app is responsive, and a native iPhone app (beta) exists; see item 18. No Android app yet.
12. **Browser on-device transcription** loads transformers.js from jsDelivr and the model from Hugging Face on first use.
13. **Analytics dashboard** — events are recorded (`analytics_events`, `usage_events`); use the SQL in METRICS.md until an internal dashboard is built.
14. **Supabase default SMTP** is rate-limited; configure SMTP before inviting users.
15. **Zoom / Google Meet import** is implemented against Composio's tool schemas but hasn't been run against a connected account (none connected during development). Zoom requires cloud recording with audio transcripts; Meet requires Workspace transcripts to be on. Teams import is planned.
16. **Meeting detection** relies on window titles via Accessibility; titles vary by app version and language. False positives only cause an offer notification (at most once per call per 45 min).
17. **Private overlay** uses the OS window-sharing flag. Most screen-sharing tools honour it, but newer macOS capture APIs may not in every app — the setting says so.
18. **iPhone app (beta)** builds and runs in the simulator (sign-in, Today, Ask with citations verified). Recording on a physical device, App Store signing and TestFlight distribution still need an Apple Developer account. It records the phone's microphone only (iOS does not allow capturing other apps' call audio).
19. **MCP** works with clients that support HTTP transport with custom headers (Claude Code, Cursor, VS Code, Claude Desktop via `mcp-remote`). OAuth-based connectors (claude.ai web, ChatGPT) are planned.
20. **Comparison pages** describe competitors from their public websites as of November 2026; review them periodically.

## Pricing and live help
- Yearly and Founding Lifetime checkouts are implemented but untested against real Dodo (no API key yet). Run `npm run dodo:setup` and a test-mode purchase of each before launch.
- The seat cap is a soft limit: two buyers racing for the very last seat could both succeed (worst case a few seats over 500).
- Live meeting help sends audio at every pause (at least 4s of audio, 8s on-device), so a suggestion needs the speaker to stop for about 0.7s and then a transcription and an AI call. In a room with constant loud noise no pause is heard and pieces fall back to 45s. Speaker separation is best-effort, so a question you asked yourself may occasionally be picked up.
