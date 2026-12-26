import { test } from "node:test";
import assert from "node:assert/strict";
import { groupOf, isPublicAddress, parseUnsubscribe, unsubscribeLink } from "../src/lib/inbox-closer/tidy-rules";

const m = (email: string, subject: string, labels: string[] = [], loop: "you_owe" | "owed_to_you" | null = null) => groupOf({ email, subject, labels, loop });

test("open loops win over everything else", () => {
  assert.equal(m("dana@acme.com", "Invoice", ["CATEGORY_UPDATES"], "you_owe"), "to_reply");
  assert.equal(m("priya@acme.com", "Proposal", [], "owed_to_you"), "waiting");
});

test("mail from people is left alone, even about invoices", () => {
  assert.equal(m("marco@studio.com", "Invoice for October"), null);
  assert.equal(m("dana@acme.com", "Lunch?"), null);
  assert.equal(m("news.reporter@paper.com", "Quick question"), null);
});

test("receipts, newsletters and notifications are told apart", () => {
  assert.equal(m("no-reply@shop.com", "Your order #1234"), "receipts");
  assert.equal(m("hello@brand.com", "40% off today", ["CATEGORY_PROMOTIONS"]), "newsletters");
  assert.equal(m("writer@substack.com", "Issue 12"), "newsletters");
  assert.equal(m("notifications@github.com", "New comment"), "notifications");
});

test("one-click needs both headers, and https", () => {
  const post = "List-Unsubscribe=One-Click";
  assert.deepEqual(parseUnsubscribe("<mailto:u@x.com>, <https://x.com/u?id=1>", post), { method: "one_click", url: "https://x.com/u?id=1" });
  assert.deepEqual(parseUnsubscribe("<https://x.com/u>"), { method: "link", url: "https://x.com/u" });
  assert.deepEqual(parseUnsubscribe("<http://x.com/u>", post), { method: "none" });
  assert.deepEqual(parseUnsubscribe("<javascript:alert(1)>", post), { method: "none" });
  assert.deepEqual(parseUnsubscribe(null), { method: "none" });
});

test("mailto unsubscribes can only reach one plain address", () => {
  assert.deepEqual(parseUnsubscribe("<mailto:leave@x.com?subject=stop%20me>"), { method: "email", to: "leave@x.com", subject: "stop me" });
  assert.deepEqual(parseUnsubscribe("<mailto:a@x.com,b@y.com>"), { method: "none" });
  assert.deepEqual(parseUnsubscribe("<mailto:a%2Cb@x.com>"), { method: "none" });
  assert.deepEqual(parseUnsubscribe("<mailto:%E0%A4%A>"), { method: "none" });
  const r = parseUnsubscribe("<mailto:a@x.com?subject=hi%0D%0ABcc:%20z@z.com>");
  assert.ok(r.method === "email" && !/[\r\n]/.test(r.subject));
});

test("private and tunnelled addresses are refused", () => {
  for (const a of ["127.0.0.1", "10.0.0.1", "172.16.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "::1", "::ffff:127.0.0.1", "fd00::1", "fe80::1", "2002:7f00:1::", "2001:0:1::", "64:ff9b::7f00:1", "nope"]) assert.equal(isPublicAddress(a), false, a);
  for (const a of ["8.8.8.8", "172.32.0.1", "2606:4700::1111", "2001:4860:4860::8888"]) assert.equal(isPublicAddress(a), true, a);
});

test("security mail and people Gmail files under Updates stay put", () => {
  assert.equal(m("no-reply@accounts.google.com", "Security alert", ["CATEGORY_UPDATES"]), null);
  assert.equal(m("noreply@shop.com", "Your verification code is 123456", ["CATEGORY_PROMOTIONS"]), null);
  assert.equal(m("anna@smallco.com", "Following up", ["CATEGORY_UPDATES"]), null);
  assert.equal(m("hello@smallco.com", "Your weekly report", ["CATEGORY_UPDATES"]), "notifications");
});

test("finds an unsubscribe link in the email, https only", () => {
  assert.equal(unsubscribeLink('<a href="https://x.com/buy">Buy</a> <a class="f" href="https://x.com/u?a=1&amp;b=2"><span>Unsubscribe</span></a>'), "https://x.com/u?a=1&b=2");
  assert.equal(unsubscribeLink('<a href="javascript:alert(1)">Unsubscribe</a><a href="http://x.com/u">unsubscribe</a>'), null);
  assert.equal(unsubscribeLink('<a href="https://x.com/article">Read more</a>'), null);
});
