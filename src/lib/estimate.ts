import { currentTreatment, monthlyCost } from "./engine";
import { findModel } from "./pricing";
import { workloadLineSchema, type TaskType, type WorkloadLine } from "./workload";

/**
 * Starting sizes for people who only know their bill. These are our own rough
 * guesses, not measured averages, so the form marks every one as a guess.
 */
export const TYPICAL_REQUEST: Record<
  TaskType,
  Pick<WorkloadLine, "inputTokens" | "outputTokens" | "repeatedPrefixShare">
> = {
  chat: { inputTokens: 2_500, outputTokens: 300, repeatedPrefixShare: 0.5 },
  extraction: { inputTokens: 800, outputTokens: 50, repeatedPrefixShare: 0.5 },
  summarisation: { inputTokens: 4_000, outputTokens: 400, repeatedPrefixShare: 0.1 },
  code: { inputTokens: 6_000, outputTokens: 1_000, repeatedPrefixShare: 0.3 },
  rag: { inputTokens: 4_000, outputTokens: 400, repeatedPrefixShare: 0.3 },
  agentic: { inputTokens: 10_000, outputTokens: 1_000, repeatedPrefixShare: 0.6 },
};

type Known = Pick<
  WorkloadLine,
  "modelId" | "taskType" | "quality" | "alreadyCaching" | "alreadyBatching"
>;

/** Finds the number of typical requests that adds up to the bill, or null when none does. */
export function lineFromBill(known: Known, monthlyBill: number): WorkloadLine | null {
  const model = findModel(known.modelId);
  if (!model || !(monthlyBill > 0) || !Number.isFinite(monthlyBill)) return null;

  const withRequests = (requestsPerMonth: number): WorkloadLine => ({
    ...known,
    ...TYPICAL_REQUEST[known.taskType],
    batchableShare: 0,
    requestsPerMonth,
  });
  const cost = (requests: number) => {
    const line = withRequests(requests);
    return monthlyCost(line, model, currentTreatment(line, model));
  };

  // Cache hits depend on traffic, so the price of a request is not fixed. Search for it.
  let low = 0;
  let high = 10_000_000_000;
  if (cost(high) < monthlyBill) return null;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (cost(middle) < monthlyBill) low = middle;
    else high = middle;
  }
  const parsed = workloadLineSchema.safeParse(withRequests(high));
  return parsed.success ? parsed.data : null;
}
