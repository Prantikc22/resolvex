import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { config } from "./config.js";

mkdirSync(config.dataDir, { recursive: true });
export const db = new DatabaseSync(join(config.dataDir, "inbox-closer.db"));

db.exec(`
  create table if not exists loops (
    id integer primary key autoincrement,
    thread_key text not null,
    direction text not null check (direction in ('you_owe', 'owed_to_you')),
    counterpart_name text,
    counterpart_email text,
    subject text,
    quote text,
    reason text,
    due text,
    status text not null default 'open',
    reply_to_message_id text,
    references_header text,
    draft text,
    last_message_at text,
    created_at text not null default (datetime('now')),
    updated_at text not null default (datetime('now')),
    unique (thread_key, direction)
  );
  create table if not exists scans (
    id integer primary key autoincrement,
    threads integer not null default 0,
    found integer not null default 0,
    error text,
    created_at text not null default (datetime('now'))
  );
`);

export function openLoops() {
  return db.prepare("select * from loops where status in ('open','drafted') order by last_message_at desc").all();
}

export function loop(id) {
  return db.prepare("select * from loops where id = ?").get(id);
}

export function lastScan() {
  return db.prepare("select * from scans order by id desc limit 1").get() ?? null;
}

export function knownThreads() {
  return new Map(db.prepare("select thread_key, max(last_message_at) as at from loops group by thread_key").all().map((r) => [r.thread_key, r.at]));
}

export function upsertLoop(row) {
  db.prepare(`
    insert into loops (thread_key, direction, counterpart_name, counterpart_email, subject, quote, reason, due, status, reply_to_message_id, references_header, last_message_at)
    values (:thread_key, :direction, :counterpart_name, :counterpart_email, :subject, :quote, :reason, :due, 'open', :reply_to_message_id, :references_header, :last_message_at)
    on conflict (thread_key, direction) do update set
      counterpart_name = excluded.counterpart_name, counterpart_email = excluded.counterpart_email, subject = excluded.subject,
      quote = excluded.quote, reason = excluded.reason, due = excluded.due, status = 'open', draft = null,
      reply_to_message_id = excluded.reply_to_message_id, references_header = excluded.references_header,
      last_message_at = excluded.last_message_at, updated_at = datetime('now')
  `).run(row);
}

export function setStatus(id, status) {
  db.prepare("update loops set status = ?, updated_at = datetime('now') where id = ?").run(status, id);
}

export function closeAnswered(threadKey, answeredAt) {
  db.prepare("update loops set status = 'done', updated_at = datetime('now') where thread_key = ? and direction = 'you_owe' and status in ('open','drafted') and last_message_at < ?").run(threadKey, answeredAt);
}

export function saveDraft(id, draft) {
  db.prepare("update loops set draft = ?, status = 'drafted', updated_at = datetime('now') where id = ?").run(draft, id);
}

export function recordScan(threads, found, error = null) {
  db.prepare("insert into scans (threads, found, error) values (?, ?, ?)").run(threads, found, error);
}
