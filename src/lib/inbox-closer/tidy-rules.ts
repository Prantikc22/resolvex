import { isIP } from "node:net";

/**
 * Sorting and unsubscribe rules. All plain code, no AI call, so tidying an
 * inbox costs next to nothing and gives the same answer every time.
 */
export const GROUPS = {
  to_reply: { label: "To reply", hint: "People waiting on you" },
  waiting: { label: "Waiting on them", hint: "You’re owed an answer" },
  receipts: { label: "Receipts", hint: "Orders, invoices and payments" },
  newsletters: { label: "Newsletters", hint: "Mailing lists and offers" },
  notifications: { label: "Notifications", hint: "Automatic updates from apps" },
} as const;
export type GroupKey = keyof typeof GROUPS;
export const GROUP_KEYS = Object.keys(GROUPS) as GroupKey[];

/** Groups that can safely leave the inbox. Mail from people never can. */
export const ARCHIVABLE: GroupKey[] = ["receipts", "newsletters", "notifications"];

export const labelName = (group: GroupKey) => `ResolveX/${GROUPS[group].label}`;

export type TidyMessage = { email: string | null; subject: string; labels: string[]; loop?: "you_owe" | "owed_to_you" | null };

const RECEIPT = /\b(receipt|invoice|payment (received|confirmation|successful)|order (confirmation|confirmed|#|no)|your order|refund|tax invoice)\b/i;
const NEWSLETTER = /(newsletter|digest|marketing|news@|offers?@|promo|mailer@|campaign|substack\.com|beehiiv\.com)/i;
const ROBOT = /(no-?reply|do-?not-?reply|notifications?@|notify@|alerts?@|updates?@|mailer-daemon|billing@|receipts?@|invoices?@|automated@|info@.*mail\.)/i;

/** Shared company mailboxes, as opposed to one person's address. */
const ROLE = /^(info|hello|hey|hi|team|support|help|contact|news|updates?|mail|email|marketing|service|account|accounts|admin|community|members?|orders?|sales|billing|noreply)([._+-].*)?@/i;
/** Codes and sign-in alerts stay where the user will see them. */
const SECURITY = /\b(security|sign-?in|log-?in|verif(y|ication)|password|passcode|passkey|otp|one[- ]time|2fa|two-factor|(access|login|confirmation|your) code)\b/i;

/** Which group a message belongs to, or null when it should be left alone. */
export function groupOf(m: TidyMessage): GroupKey | null {
  if (m.loop === "you_owe") return "to_reply";
  if (m.loop === "owed_to_you") return "waiting";
  const has = (l: string) => m.labels.includes(l);
  const email = m.email ?? "";
  if (SECURITY.test(m.subject)) return null;
  // Gmail files some mail from real people under Updates, so that alone isn't proof.
  const robot = ROBOT.test(email) || (has("CATEGORY_UPDATES") && ROLE.test(email));
  // A person writing "invoice attached" is a person, not a receipt.
  if (RECEIPT.test(m.subject) && (robot || has("CATEGORY_PROMOTIONS"))) return "receipts";
  if (has("CATEGORY_PROMOTIONS") || has("CATEGORY_FORUMS") || NEWSLETTER.test(email)) return "newsletters";
  if (has("CATEGORY_SOCIAL") || robot) return "notifications";
  return null;
}

export type Unsubscribe =
  | { method: "one_click"; url: string }
  | { method: "email"; to: string; subject: string }
  | { method: "link"; url: string }
  | { method: "none" };

/** Reads List-Unsubscribe (RFC 2369) and List-Unsubscribe-Post (RFC 8058). */
export function parseUnsubscribe(header: string | null | undefined, post?: string | null): Unsubscribe {
  const entries = [...(header ?? "").matchAll(/<([^>]+)>/g)].map((m) => m[1].replace(/\s+/g, ""));
  const web = entries.find((e) => /^https:\/\//i.test(e));
  const mail = entries.find((e) => /^mailto:/i.test(e));
  if (web && /List-Unsubscribe=One-Click/i.test(post ?? "")) return { method: "one_click", url: web };
  if (mail) {
    const [to, query = ""] = mail.slice(7).split("?");
    let address = "";
    try {
      address = decodeURIComponent(to);
    } catch {
      /* malformed address */
    }
    if (/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(address))
      return { method: "email", to: address, subject: (new URLSearchParams(query).get("subject") ?? "unsubscribe").replace(/[\r\n]+/g, " ").slice(0, 200) };
  }
  if (web) return { method: "link", url: web };
  return { method: "none" };
}

/** Finds the unsubscribe link in an email's HTML, for senders without the header. */
export function unsubscribeLink(html: string): string | null {
  for (const m of html.slice(0, 1_000_000).matchAll(/<a\s[^>]{0,4000}?href\s*=\s*["']([^"']{1,3000})["'][^>]{0,4000}>([\s\S]{0,600}?)<\/a>/gi)) {
    const text = m[2].replace(/<[^>]+>/g, " ");
    if (!/unsubscribe|opt[ -]?out|(email|notification|communication|mailing|subscription)s? (preferences|settings)|manage (your )?(subscription|preference|notification)s?/i.test(text)) continue;
    const url = m[1].replace(/&amp;/g, "&").trim();
    if (/^https:\/\//i.test(url) && URL.canParse(url)) return url;
  }
  return null;
}

/** True only for addresses on the public internet. */
export function isPublicAddress(address: string): boolean {
  const version = isIP(address);
  if (version === 4) {
    const [a, b, c] = address.split(".").map(Number);
    return !(
      a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0 && (c === 0 || c === 2)) ||
      (a === 198 && (b === 18 || b === 19)) ||
      (a === 198 && b === 51 && c === 100) ||
      (a === 203 && b === 0 && c === 113)
    );
  }
  // Global unicast IPv6 only, minus ranges that can wrap or tunnel an IPv4 address.
  if (version === 6) return /^[23]/i.test(address) && !/^(2002:|2001:0{0,4}:|2001:db8:)/i.test(address);
  return false;
}
