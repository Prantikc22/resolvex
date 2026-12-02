import { createClient } from "@supabase/supabase-js";

/** Creates (or resets) a confirmed test user for local/e2e testing. */
async function main() {
  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;
  if (!email || !password) throw new Error("Set TEST_USER_EMAIL and TEST_USER_PASSWORD in .env.local");
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data: list } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const existing = list.users.find((u) => u.email === email);
  if (existing) {
    await admin.auth.admin.updateUserById(existing.id, { password, email_confirm: true });
    console.log(`Reset test user ${existing.id}`);
    return;
  }
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: "Test User", timezone: "Asia/Kolkata" } });
  if (error) throw error;
  console.log(`Created test user ${data.user.id}`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
