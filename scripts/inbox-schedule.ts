import pg from "pg";

/**
 * Schedules the Inbox Closer background scan job in Supabase (pg_cron →
 * pg_net → /api/cron/inbox-closer). Vercel Hobby cron runs only once a day, so
 * the database is the clock. CRON_SECRET is stored in Supabase Vault, never
 * in a migration or in git. Safe to re-run; `--off` removes the job.
 *
 *   npm run inbox:schedule                         # https://www.getresolvex.com
 *   npm run inbox:schedule -- https://staging.example.com
 *   npm run inbox:schedule -- --every 5            # every 5 minutes (1–30)
 *   npm run inbox:schedule -- --off
 */
const JOB = "resolvex-inbox-closer";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  const secret = process.env.CRON_SECRET;
  if (!connectionString || !secret) throw new Error("DATABASE_URL and CRON_SECRET are required");
  const off = process.argv.includes("--off");
  const origin = (process.argv.slice(2).find((a) => a.startsWith("https://")) ?? "https://www.getresolvex.com").replace(/\/$/, "");
  const everyArg = process.argv.indexOf("--every");
  const every = everyArg > 0 ? Number(process.argv[everyArg + 1]) : 10;
  if (!Number.isInteger(every) || every < 1 || every > 30) throw new Error("--every takes whole minutes from 1 to 30");
  const schedule = every === 1 ? "* * * * *" : `*/${every} * * * *`;

  const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: false } });
  await client.connect();
  try {
    await client.query("select cron.unschedule(jobid) from cron.job where jobname = $1", [JOB]);
    if (off) {
      console.log(`removed ${JOB}`);
      return;
    }
    const { rows } = await client.query("select id from vault.secrets where name = 'resolvex_cron_secret'");
    if (rows.length) await client.query("select vault.update_secret($1, $2)", [rows[0].id, secret]);
    else await client.query("select vault.create_secret($1, 'resolvex_cron_secret')", [secret]);

    const url = `${origin}/api/cron/inbox-closer`;
    const command = `select net.http_get(
      url := ${pg.escapeLiteral(url)},
      headers := jsonb_build_object('Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'resolvex_cron_secret')),
      timeout_milliseconds := 55000
    )`;
    await client.query("select cron.schedule($1, $2, $3)", [JOB, schedule, command]);
    console.log(`scheduled ${JOB}: every ${every === 1 ? "minute" : `${every} minutes`} → ${url}`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
