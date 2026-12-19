import { createHash, randomBytes } from "node:crypto";
import type { Db } from "./db";

const HOUR = 60 * 60;

export const RATE_LIMITS = {
  intake: { max: 10, windowSeconds: HOUR },
  report: { max: 30, windowSeconds: HOUR },
  lead: { max: 5, windowSeconds: HOUR },
  /** Per recipient, so nobody can use the form to flood someone else's inbox. */
  recipient: { max: 3, windowSeconds: 24 * HOUR },
} as const;

export type LimitName = keyof typeof RATE_LIMITS;

const salt = process.env.HASH_SALT ?? randomBytes(16).toString("hex");

/** We only need to recognise a repeat visitor, so the raw IP or email is never stored here. */
function hashed(subject: string): string {
  return createHash("sha256").update(salt).update(subject).digest("hex").slice(0, 32);
}

/** Counts one attempt and says whether it is allowed. */
export async function allowAttempt(
  db: Db,
  limit: LimitName,
  subject: string,
  now = Date.now(),
): Promise<boolean> {
  const { max, windowSeconds } = RATE_LIMITS[limit];
  const windowStart = Math.floor(now / 1000 / windowSeconds) * windowSeconds;
  const { rows } = await db.query<{ hits: number }>(
    `INSERT INTO rate_limits (key, window_start, hits) VALUES ($1, $2, 1)
     ON CONFLICT (key, window_start) DO UPDATE SET hits = rate_limits.hits + 1
     RETURNING hits`,
    [`${limit}:${hashed(subject)}`, windowStart],
  );
  if (rows[0].hits === 1) {
    await db.query("DELETE FROM rate_limits WHERE window_start < $1", [
      Math.floor(now / 1000) - 2 * 24 * HOUR,
    ]);
  }
  return rows[0].hits <= max;
}

const utcDay = (now: number) => new Date(now).toISOString().slice(0, 10);

/**
 * Sets money aside before an LLM call. Check and update are one statement, so
 * parallel requests cannot slip past the cap together.
 */
export async function reserveSpend(
  db: Db,
  usd: number,
  dailyCapUsd: number,
  now = Date.now(),
): Promise<boolean> {
  const { rows } = await db.query(
    `INSERT INTO llm_spend (day, usd)
     SELECT $1::date, $2::numeric WHERE $2::numeric <= $3::numeric
     ON CONFLICT (day) DO UPDATE SET usd = llm_spend.usd + EXCLUDED.usd
     WHERE llm_spend.usd + EXCLUDED.usd <= $3::numeric
     RETURNING usd`,
    [utcDay(now), usd, dailyCapUsd],
  );
  return rows.length > 0;
}

/** Gives back what a finished call did not use. */
export async function releaseSpend(db: Db, usd: number, now = Date.now()): Promise<void> {
  await db.query("UPDATE llm_spend SET usd = GREATEST(usd - $2::numeric, 0) WHERE day = $1::date", [
    utcDay(now),
    Math.max(usd, 0),
  ]);
}
