import { sql } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { closeDb, getDb } from "./db";

afterAll(closeDb);

// AD-9: every table has row level security on, with no policies, so a Data API
// that is switched on by mistake still shows no rows. The app connects as the
// table owner, which RLS does not apply to, so it reads and writes as before.
describe("AD-9 row level security on every table", () => {
  it("has RLS on for every table in the public schema, and no policy", async () => {
    const db = await getDb();
    const tables = (await db.execute(
      sql`select c.relname as name, c.relrowsecurity as rls
          from pg_class c join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = 'public' and c.relkind = 'r'
          order by c.relname`,
    )) as unknown as { rows?: { name: string; rls: boolean }[] };
    const rows =
      tables.rows ?? (tables as unknown as { name: string; rls: boolean }[]);
    expect(rows.map((row) => row.name)).toEqual([
      "ai_usage",
      "applications",
      "keyword_lists",
      "local_meta",
      "profiles",
      "sessions",
      "students",
    ]);
    expect(rows.filter((row) => !row.rls)).toEqual([]);
    const policies = (await db.execute(
      sql`select count(*)::int as n from pg_policies where schemaname = 'public'`,
    )) as unknown as { rows?: { n: number }[] };
    const count = (policies.rows ?? (policies as unknown as { n: number }[]))[0]
      ?.n;
    expect(count).toBe(0);
  });
});
