import { Pool } from "pg";

/** The small part of a Postgres client we use. Both pg and PGlite fit it. */
export interface Db {
  query<Row>(text: string, params?: unknown[]): Promise<{ rows: Row[] }>;
}

export const SCHEMA = `
  CREATE TABLE IF NOT EXISTS reports (
    id text PRIMARY KEY,
    workload jsonb NOT NULL,
    result jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS leads (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    report_id text NOT NULL REFERENCES reports(id),
    kind text NOT NULL,
    email text NOT NULL,
    company text,
    role text,
    spend_band text,
    emailed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS rate_limits (
    key text NOT NULL,
    window_start bigint NOT NULL,
    hits integer NOT NULL,
    PRIMARY KEY (key, window_start)
  );
  CREATE TABLE IF NOT EXISTS llm_spend (
    day date PRIMARY KEY,
    usd numeric NOT NULL
  );
`;

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const pool = new Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 3_000 });
    // Without a listener, a dropped idle connection would crash the process.
    pool.on("error", (error) => console.error("Postgres connection lost:", error.message));
    await pool.query(SCHEMA);
    return {
      query: async <Row>(text: string, params?: unknown[]) => {
        const { rows } = await pool.query(text, params);
        return { rows: rows as Row[] };
      },
    };
  }
  if (process.env.NODE_ENV === "production") throw new Error("DATABASE_URL is not set");

  // Local development without Postgres: an embedded one that writes to .data/.
  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdirSync } = await import("node:fs");
  mkdirSync(".data", { recursive: true });
  const local = new PGlite(".data/pglite");
  await local.exec(SCHEMA);
  return local;
}

const shared = globalThis as typeof globalThis & { overtokenDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!shared.overtokenDb) {
    shared.overtokenDb = connect();
    // Let the next request try again instead of caching the failure forever.
    shared.overtokenDb.catch(() => {
      shared.overtokenDb = undefined;
    });
  }
  return shared.overtokenDb;
}
