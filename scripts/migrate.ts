import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import pg from "pg";

/**
 * Applies supabase/migrations/*.sql in order, once each, inside a transaction
 * per file. Applied files are recorded in public.schema_migrations, so the
 * command is safe to re-run. Nothing is ever dropped automatically.
 */
async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required");

  const directory = resolve("supabase/migrations");
  const files = (await readdir(directory)).filter((f) => f.endsWith(".sql")).sort();
  const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: false } });
  await client.connect();
  try {
    await client.query(
      "create table if not exists public.schema_migrations (name text primary key, applied_at timestamptz not null default now())",
    );
    await client.query("alter table public.schema_migrations enable row level security");
    const { rows } = await client.query<{ name: string }>("select name from public.schema_migrations");
    const applied = new Set(rows.map((row) => row.name));
    for (const file of files) {
      if (applied.has(file)) {
        console.log(`skip   ${file}`);
        continue;
      }
      const sql = await readFile(resolve(directory, file), "utf8");
      await client.query("begin");
      try {
        await client.query(sql);
        await client.query("insert into public.schema_migrations (name) values ($1)", [file]);
        await client.query("commit");
        console.log(`apply  ${file}`);
      } catch (error) {
        await client.query("rollback");
        throw new Error(`${file} failed: ${(error as Error).message}`);
      }
    }
    console.log("Schema is up to date.");
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
