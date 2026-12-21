import { Client } from "pg";

import { listings } from "./discovery-fixtures";
import { normalizeTerm } from "../packages/contracts/discovery";
async function seed() {
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    !url.pathname.startsWith("/pmv_")
  )
    throw Error("Use an explicit local pmv_ development database");
  const db = new Client({ connectionString: url.href });
  await db.connect();
  try {
    await db.query("BEGIN");
    await db.query("SELECT pg_advisory_xact_lock(40007)");
    let inserted = 0;
    for (const row of listings()) {
      const key = row.domain + ":" + row.href;
      if (
        (
          await db.query(
            "SELECT 1 FROM discovery_snapshot WHERE fixture_key=$1",
            [key],
          )
        ).rowCount
      )
        continue;
      const id = async (sql: string, params: unknown[]) =>
        String((await db.query(sql, params)).rows[0].id);
      const category = await id(
        "INSERT INTO category(domain_id,label) VALUES($1,$2) ON CONFLICT(domain_id,label) DO UPDATE SET label=excluded.label RETURNING id",
        [row.domain, row.category],
      );
      const venue = await id(
        "INSERT INTO venue(name,city,time_zone) VALUES($1,$2,$3) RETURNING id",
        [row.venue, row.city, row.zone ?? "Asia/Kolkata"],
      );
      const event = await id(
        "INSERT INTO event(category_id,title) VALUES($1,$2) RETURNING id",
        [category, row.title],
      );
      const session = await id(
        "INSERT INTO experience_session(event_id,venue_id,starts_at) VALUES($1,$2,$3) RETURNING id",
        [event, venue, row.starts],
      );
      const grant = await id(
        "INSERT INTO asset_grant(venue_id,expires_at) VALUES($1,now()+interval '90 days') RETURNING id",
        [venue],
      );
      const terms = normalizeTerm(
        [
          row.title,
          row.venue,
          row.city,
          row.destination,
          row.category,
          row.domain,
          new Intl.DateTimeFormat("sv-SE", {
            timeZone: row.zone ?? "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          }).format(new Date(row.starts)),
          ...row.tags,
        ]
          .filter(Boolean)
          .join(" "),
      );
      await db.query(
        "INSERT INTO discovery_snapshot(session_id,venue_id,grant_id,fixture_key,href,terms,tags,amount_inr,duration_minutes,destination,accessible,expires_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,now()+interval '90 days')",
        [
          session,
          venue,
          grant,
          key,
          row.href,
          terms,
          row.tags,
          row.amount,
          row.minutes ?? null,
          row.destination ?? "",
          row.accessible ?? null,
        ],
      );
      inserted++;
    }
    await db.query("COMMIT");
    console.log("Published local demo discovery entries:", inserted);
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  } finally {
    await db.end();
  }
}
void seed().catch(() => {
  console.error("Discovery fixture import failed");
  process.exitCode = 1;
});
