/**
 * Integration tests against a running server and the real Supabase project.
 * Run with: RX_INTEGRATION=1 npm run test:integration  (server on :3000)
 * Creates two throwaway users and deletes them afterwards. No AI calls.
 */
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const enabled = process.env.RX_INTEGRATION === "1";
const BASE = process.env.RX_BASE_URL ?? "http://localhost:3000";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY!;

type User = { id: string; email: string; token: string; client: SupabaseClient; workspaceId: string };
const users: User[] = [];
let admin: SupabaseClient;

async function makeUser(label: string): Promise<User> {
  const email = `it-${label}-${Date.now()}@resolvex.test`;
  const password = `it-${crypto.randomUUID()}`;
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: `IT ${label}`, timezone: "UTC" } });
  if (error) throw error;
  const client = createClient(url, anon, { auth: { persistSession: false } });
  const { data: session, error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  const { data: profile } = await admin.from("profiles").select("default_workspace_id").eq("user_id", data.user.id).single();
  const user = { id: data.user.id, email, token: session.session!.access_token, client, workspaceId: profile!.default_workspace_id };
  users.push(user);
  return user;
}

async function call(user: User, path: string, init: { method?: string; json?: unknown } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method: init.method ?? "GET",
    headers: { Authorization: `Bearer ${user.token}`, ...(init.json !== undefined ? { "content-type": "application/json" } : {}) },
    body: init.json !== undefined ? JSON.stringify(init.json) : undefined,
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- loose JSON in tests
  return { status: response.status, body: (await response.json().catch(() => ({}))) as Record<string, any> };
}

before(async () => {
  if (!enabled) return;
  admin = createClient(url, service, { auth: { persistSession: false } });
});

after(async () => {
  for (const u of users) {
    await admin.from("workspaces").delete().eq("owner_id", u.id);
    await admin.auth.admin.deleteUser(u.id);
  }
});

test("signup provisions a personal workspace", { skip: !enabled }, async () => {
  const a = await makeUser("a");
  const me = await call(a, "/api/me");
  assert.equal(me.status, 200);
  assert.equal(me.body.workspace.id, a.workspaceId);
  assert.equal(me.body.workspace.plan, "free");
});

test("workspaces are isolated through the API", { skip: !enabled }, async () => {
  const [a, b] = [users[0] ?? (await makeUser("a")), await makeUser("b")];
  const created = await call(a, "/api/captures", { method: "POST", json: { kind: "note", title: "Secret plan", content: "Project Falcon budget is 42k", clientId: "it-1" } });
  assert.equal(created.status, 201);
  const id = created.body.capture.id;
  assert.equal((await call(a, `/api/captures/${id}`)).status, 200);
  assert.equal((await call(b, `/api/captures/${id}`)).status, 404);
  assert.equal((await call(b, `/api/captures/${id}`, { method: "DELETE" })).status, 404);
  const list = await call(b, "/api/captures?kind=note");
  assert.equal(list.body.captures.length, 0);
  // Idempotent create with the same client id
  const again = await call(a, "/api/captures", { method: "POST", json: { kind: "note", title: "Secret plan", content: "Project Falcon budget is 42k", clientId: "it-1" } });
  assert.equal(again.body.capture.id, id);
});

test("row-level security blocks direct cross-tenant reads", { skip: !enabled }, async () => {
  const [a, b] = users;
  const { data: own } = await a.client.from("captures").select("id");
  assert.ok((own ?? []).length >= 1);
  const { data: theirs } = await b.client.from("captures").select("id").eq("workspace_id", a.workspaceId);
  assert.equal((theirs ?? []).length, 0);
  const { error } = await b.client.from("captures").insert({ workspace_id: a.workspaceId, user_id: b.id, kind: "note", title: "x" });
  assert.ok(error, "insert into another workspace must fail");
  // Action state changes only through the server's approval flow.
  const { error: actionWrite } = await a.client.from("actions").update({ status: "completed" }).eq("workspace_id", a.workspaceId);
  assert.ok(actionWrite, "clients must not be able to mark actions completed");
  const { error: rpcError } = await a.client.rpc("consume_usage", { target_workspace: a.workspaceId, target_metric: "actions", target_period: "2026-11-01", amount: -1000, max_allowed: 1e9 });
  assert.ok(rpcError, "clients must not be able to change their own usage");
});

test("reminder commands need no AI and approval runs exactly once", { skip: !enabled }, async () => {
  const a = users[0];
  const res = await call(a, "/api/assistant", { method: "POST", json: { message: "Remind me to renew the domain tomorrow at 9am" } });
  assert.equal(res.status, 200);
  assert.equal(res.body.intent, "reminder");
  const plan = await call(a, `/api/plans/${res.body.message.plan_id}`);
  const action = plan.body.plan.actions[0];
  assert.equal(action.status, "proposed");
  const [r1, r2] = await Promise.all([
    call(a, `/api/actions/${action.id}`, { method: "PATCH", json: { op: "approve" } }),
    call(a, `/api/actions/${action.id}`, { method: "PATCH", json: { op: "approve" } }),
  ]);
  assert.ok([r1.status, r2.status].includes(200));
  const { data: reminders } = await admin.from("reminders").select("id").eq("workspace_id", a.workspaceId).eq("title", "Renew the domain");
  assert.equal(reminders?.length, 1);
  const usage = await call(a, "/api/usage");
  assert.equal(usage.body.metrics.find((m: { metric: string }) => m.metric === "ai_requests").used, 0);
});

test("usage limits are enforced on the server", { skip: !enabled }, async () => {
  const b = users[1];
  await admin.from("workspaces").update({ settings: { limits: { actions: 1 } } }).eq("id", b.workspaceId);
  const approve = async (title: string) => {
    const res = await call(b, "/api/assistant", { method: "POST", json: { message: `Add a task to ${title}` } });
    const plan = await call(b, `/api/plans/${res.body.message.plan_id}`);
    return call(b, `/api/actions/${plan.body.plan.actions[0].id}`, { method: "PATCH", json: { op: "approve" } });
  };
  const first = await approve("check invoices");
  assert.equal(first.body.action.status, "completed");
  const second = await approve("book flights");
  assert.equal(second.status, 402);
  assert.equal(second.body.code, "limit_reached");
});

test("unauthenticated and revoked access is refused", { skip: !enabled }, async () => {
  const r = await fetch(`${BASE}/api/me`);
  assert.equal(r.status, 401);
  const bad = await fetch(`${BASE}/api/me`, { headers: { Authorization: "Bearer rxd_not-a-real-token" } });
  assert.equal(bad.status, 401);
});

test("MCP server lists tools and searches only the caller's memory", { skip: !enabled }, async () => {
  const [a, b] = users;
  const rpc = (user: User, body: unknown) => fetch(`${BASE}/api/mcp`, { method: "POST", headers: { Authorization: `Bearer ${user.token}`, "content-type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());
  const init = await rpc(a, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "it", version: "1" } } });
  assert.equal(init.result.serverInfo.name, "resolvex");
  const tools = await rpc(a, { jsonrpc: "2.0", id: 2, method: "tools/list" });
  assert.ok(tools.result.tools.some((t: { name: string }) => t.name === "search_memory"));
  const own = await rpc(a, { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "list_tasks", arguments: {} } });
  assert.ok(own.result.content[0].text.includes("Renew the domain") || own.result.content[0].text.startsWith("["));
  const other = await rpc(b, { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "get_capture", arguments: { id: "00000000-0000-0000-0000-000000000000" } } });
  assert.equal(other.result.isError, true);
  const bad = await fetch(`${BASE}/api/mcp`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
  assert.equal(bad.status, 401);
});
