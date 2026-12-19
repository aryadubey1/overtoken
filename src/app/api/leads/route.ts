import { leadSchema } from "@/lib/lead";
import { sendReportEmail } from "@/server/email";
import { accept, problem } from "@/server/http";
import { markEmailed, saveLead } from "@/server/leads";
import { allowAttempt } from "@/server/limits";
import { findReport } from "@/server/reports";

export async function POST(request: Request) {
  const accepted = await accept(request, leadSchema, "lead");
  if (accepted instanceof Response) return accepted;
  const { db, body: lead } = accepted;

  try {
    const saved = await findReport(db, lead.reportId);
    if (!saved) return problem(404, "no_report", "We could not find that report.");

    const leadId = await saveLead(db, lead);
    const emailed =
      (await allowAttempt(db, "recipient", lead.email)) &&
      (await sendReportEmail(lead.email, saved.id, saved.report.annualSaving));
    if (emailed) await markEmailed(db, leadId);
    return Response.json({ emailed }, { status: 201 });
  } catch (error) {
    console.error("Could not save lead:", error instanceof Error ? error.message : error);
    return problem(503, "storage_down", "We could not save your details. Please try again.");
  }
}
