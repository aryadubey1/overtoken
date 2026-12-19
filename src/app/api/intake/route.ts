import { descriptionSchema } from "@/lib/intake";
import { accept, problem } from "@/server/http";
import { readDescription, type IntakeFailure } from "@/server/intake";

const FAILURES: Record<IntakeFailure, [status: number, message: string]> = {
  off: [503, "Reading plain English is switched off right now."],
  over_budget: [503, "This free tool has used up its AI budget for today."],
  failed: [502, "We could not turn that into numbers."],
  unclear: [422, "We could not find an LLM workload in that text."],
};

export async function POST(request: Request) {
  const accepted = await accept(request, descriptionSchema, "intake");
  if (accepted instanceof Response) return accepted;
  try {
    const result = await readDescription(accepted.db, accepted.body.description);
    if ("lines" in result) return Response.json(result);
    const [status, message] = FAILURES[result.failure];
    return problem(status, result.failure, message);
  } catch (error) {
    console.error("Intake failed:", error instanceof Error ? error.message : error);
    return problem(502, "failed", FAILURES.failed[1]);
  }
}
