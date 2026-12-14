import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import MailComposer from "nodemailer/lib/mail-composer/index.js";
import { config } from "./config.js";

const AUTOMATED = /(no-?reply|do-?not-?reply|notifications?@|mailer-daemon|postmaster|newsletter|digest|updates?@|alerts?@|billing@|receipts?@|calendar-notification|invitations?@)/i;

function client() {
  return new ImapFlow({
    host: config.imap.host,
    port: config.imap.port,
    secure: config.imap.secure,
    auth: { user: config.imap.user, pass: config.imap.pass },
    logger: false,
  });
}

/** Finds a special-use mailbox (\Sent, \Drafts) unless one was configured. */
async function specialBox(imap, flag, configured) {
  if (configured) return configured;
  const boxes = await imap.list();
  return boxes.find((b) => b.specialUse === flag)?.path ?? null;
}

function clean(text) {
  return String(text ?? "")
    .replace(/\r/g, "")
    .split(/\n(?:On .{0,200}wrote:|-{2,} ?Original Message|From: .+\nSent: )/i)[0]
    .split("\n")
    .filter((line) => !line.trim().startsWith(">"))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 1200);
}

async function readBox(imap, path, since, mine, me, limit) {
  const out = [];
  const lock = await imap.getMailboxLock(path);
  try {
    const uids = (await imap.search({ since }, { uid: true })) || [];
    for await (const msg of imap.fetch(uids.slice(-limit), { source: true, envelope: true, internalDate: true, labels: true, threadId: true }, { uid: true })) {
      const parsed = await simpleParser(msg.source);
      const from = parsed.from?.value?.[0] ?? {};
      const fromEmail = (from.address ?? "").toLowerCase();
      const references = [].concat(parsed.references ?? []);
      const root = references[0] ?? parsed.inReplyTo ?? parsed.messageId;
      out.push({
        messageId: parsed.messageId ?? `${path}:${msg.uid}`,
        threadKey: msg.threadId ? `gm:${msg.threadId}` : (root ?? `${(parsed.subject ?? "").replace(/^(re|fwd?):\s*/gi, "")}`),
        root,
        references: [...references, parsed.messageId].filter(Boolean).join(" "),
        fromName: from.name || null,
        fromEmail: fromEmail || null,
        to: parsed.to?.value?.map((v) => v.address).join(", ") ?? null,
        subject: (parsed.subject ?? "").slice(0, 200),
        text: clean(parsed.text),
        at: (parsed.date ?? msg.internalDate ?? new Date()).toISOString(),
        mine: mine || fromEmail === me,
        automated: AUTOMATED.test(fromEmail) || Boolean(parsed.headers.get("list-unsubscribe")),
      });
    }
  } finally {
    lock.release();
  }
  return out;
}

/** Recent threads (inbox + sent), each with its last few messages. */
export async function recentThreads() {
  const imap = client();
  await imap.connect();
  try {
    const since = new Date(Date.now() - config.scan.days * 86_400_000);
    const me = config.imap.user.toLowerCase();
    const sentBox = await specialBox(imap, "\\Sent", config.imap.sent);
    const half = Math.ceil(config.scan.maxMessages / 2);
    const messages = [
      ...(await readBox(imap, config.imap.inbox, since, false, me, half)),
      ...(sentBox ? await readBox(imap, sentBox, since, true, me, half) : []),
    ];
    // Group by thread root, so a reply in Sent joins its inbox thread.
    const rootOf = new Map();
    for (const m of messages) for (const id of [m.messageId, ...m.references.split(" ")]) if (id && !rootOf.has(id)) rootOf.set(id, m.root ?? m.threadKey);
    const threads = new Map();
    for (const m of messages) {
      const key = m.threadKey.startsWith("gm:") ? m.threadKey : String(rootOf.get(m.messageId) ?? m.threadKey);
      threads.set(key, [...(threads.get(key) ?? []), m]);
    }
    return [...threads.entries()]
      .map(([key, list]) => {
        const sorted = list.sort((a, b) => a.at.localeCompare(b.at));
        return { key, subject: sorted.at(-1).subject || sorted[0].subject, messages: sorted.slice(-4) };
      })
      .filter((t) => !(t.messages.every((m) => !m.mine && m.automated)))
      .sort((a, b) => b.messages.at(-1).at.localeCompare(a.messages.at(-1).at));
  } finally {
    await imap.logout().catch(() => {});
  }
}

/** Saves a reply into the Drafts folder, threaded under the original. */
export async function saveReplyDraft({ to, subject, body, inReplyTo, references }) {
  const raw = await new MailComposer({
    from: config.imap.user,
    to,
    subject: /^re:/i.test(subject ?? "") ? subject : `Re: ${subject ?? ""}`,
    text: body,
    inReplyTo,
    references,
  }).compile().build();
  const imap = client();
  await imap.connect();
  try {
    const drafts = await specialBox(imap, "\\Drafts", config.imap.drafts);
    if (!drafts) throw new Error("Couldn't find your Drafts folder. Set IMAP_DRAFTS.");
    await imap.append(drafts, raw, ["\\Draft", "\\Seen"]);
    return drafts;
  } finally {
    await imap.logout().catch(() => {});
  }
}
