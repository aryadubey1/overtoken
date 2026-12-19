import type { Lead } from "@/lib/lead";
import type { Db } from "./db";

export async function saveLead(db: Db, lead: Lead): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO leads (report_id, kind, email, company, role, spend_band)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [
      lead.reportId,
      lead.kind,
      lead.email,
      lead.company || null,
      lead.role || null,
      lead.spendBand || null,
    ],
  );
  return String(rows[0].id);
}

export async function markEmailed(db: Db, leadId: string): Promise<void> {
  await db.query("UPDATE leads SET emailed_at = now() WHERE id = $1", [leadId]);
}
