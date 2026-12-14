# Inbox Closer Community

**Never be the one who forgot to reply.**

Inbox Closer reads your recent email and finds the loops you need to close:

- **You owe**: questions you haven't answered, and promises you made in writing ("I'll send it Friday").
- **Waiting on them**: proposals, asks and intros where the other side went quiet.

For each one it writes a reply in your voice and saves it to your Drafts folder, threaded under the original. Nothing is ever sent for you.

This is the self-hosted, open-source edition of [Inbox Closer by ResolveX](https://www.getresolvex.com/inbox-closer). It runs on your own machine with your own AI key. Your mail never leaves your server except for the AI call you configure (and with a local model like Ollama, not even that).

## Run it in 2 minutes

You need Docker, an IMAP mailbox and an AI key (or a local model).

```bash
git clone https://github.com/Prantikc22/resolvex.git
cd resolvex/open-source/inbox-closer
cp .env.example .env   # fill in your mailbox and AI settings
docker compose up -d
```

Open <http://localhost:8787>. The first scan starts a few seconds after launch.

**Gmail:** turn on 2-step verification, create an [App Password](https://myaccount.google.com/apppasswords) and use it as `IMAP_PASSWORD`.

### Without Docker

Node.js 22.5 or newer:

```bash
npm install
cp .env.example .env
node --env-file=.env --disable-warning=ExperimentalWarning src/server.js
```

Or just scan once from the terminal: `node --env-file=.env src/cli.js scan`.

## How it works

1. Reads the last `SCAN_DAYS` days of your inbox and sent folder over IMAP and groups messages into threads.
2. Skips newsletters, receipts and other automated mail before any AI call.
3. Sends compact thread snippets (last 4 messages, 500 characters each) to your AI model in batches of 15, which decides whether each thread is an open loop.
4. Stores only the subject, the person, one short quote and the reason in a local SQLite file (`data/`).
5. When you ask for a draft, it writes the reply and saves it to your Drafts folder on save.

Threads you've answered since are closed automatically on the next scan.

## Settings

| Variable | What it does |
|---|---|
| `IMAP_HOST`, `IMAP_PORT`, `IMAP_USER`, `IMAP_PASSWORD` | Your mailbox |
| `IMAP_SENT`, `IMAP_DRAFTS` | Folder names, if not detected automatically |
| `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` | Any OpenAI-compatible API |
| `AI_DRAFT_MODEL` | Optional stronger model for writing replies |
| `ADMIN_PASSWORD` | Password for the web page (set it if the port is reachable by others) |
| `SCAN_DAYS`, `SCAN_EVERY_HOURS` | How far back and how often to scan |

## Community vs. ResolveX Cloud

| | Community | [ResolveX Cloud](https://www.getresolvex.com/inbox-closer) |
|---|---|---|
| Finds replies you owe and are owed | ✓ | ✓ |
| Drafts in your voice | ✓ | ✓ |
| Gmail, Outlook and any IMAP mailbox | IMAP | Gmail and Outlook, one-click sign-in |
| Knows what you promised on calls (no bot joins) | | ✓ |
| Drafts use facts from your meetings and notes | | ✓ |
| One-tap send, in the right thread | Saves to Drafts | ✓ |
| iPhone, Android, Mac, Windows and web apps | | ✓ |
| Dictation, meeting notes, memory, booking page | | ✓ |
| Setup and hosting | You | None |

## License

[AGPL-3.0](LICENSE). You can use, modify and self-host it freely. If you offer a modified version as a network service, you must publish your changes under the same license.

Want the whole thing? The complete ResolveX app (dictation, meeting memory, follow-ups, booking and more) is open source in the [same repository](../../README.md).

Built by [Resolutex](https://www.getresolvex.com).
