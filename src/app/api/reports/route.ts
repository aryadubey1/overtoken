import { workloadSchema } from "@/lib/workload";
import { accept, problem } from "@/server/http";
import { saveReport } from "@/server/reports";

export async function POST(request: Request) {
  const accepted = await accept(request, workloadSchema, "report");
  if (accepted instanceof Response) return accepted;
  try {
    return Response.json({ id: await saveReport(accepted.db, accepted.body) }, { status: 201 });
  } catch (error) {
    console.error("Could not save report:", error);
    return problem(503, "storage_down", "We could not save your report.");
  }
}
