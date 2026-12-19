import { randomBytes } from "node:crypto";
import { io } from "next/cache";
import { cache } from "react";
import { analyseWorkload, type Report } from "@/lib/engine";
import type { Workload } from "@/lib/workload";
import { getDb, type Db } from "./db";

export interface SavedReport {
  id: string;
  report: Report;
  createdAt: Date;
}

/** Saves the result, not only the inputs, so a shared link never changes later. */
export async function saveReport(db: Db, workload: Workload): Promise<string> {
  const id = randomBytes(8).toString("base64url");
  const report = analyseWorkload(workload);
  await db.query("INSERT INTO reports (id, workload, result) VALUES ($1, $2, $3)", [
    id,
    JSON.stringify(workload),
    JSON.stringify(report),
  ]);
  return id;
}

/** Reads only the reports table, so a public page can never show who asked for it. */
export async function findReport(db: Db, id: string): Promise<SavedReport | null> {
  if (!/^[\w-]{11}$/.test(id)) return null;
  const { rows } = await db.query<{ result: Report; created_at: Date }>(
    "SELECT result, created_at FROM reports WHERE id = $1",
    [id],
  );
  const row = rows[0];
  return row ? { id, report: row.result, createdAt: new Date(row.created_at) } : null;
}

/** One lookup per request, shared by the page and its metadata. */
export const loadReport = cache(async (id: string) => {
  // Tells Next.js this belongs to request time: the database client reads the clock.
  await io();
  return findReport(await getDb(), id);
});
