import type { WorkloadLine } from "./workload";

/** Published list price in USD per 1 million tokens. */
export interface TokenPrice {
  input: number;
  output: number;
}

const TOKENS_PER_PRICE_UNIT = 1_000_000;

/** What a line costs per month at list price, before any savings. */
export function monthlyListCost(
  line: Pick<WorkloadLine, "requestsPerMonth" | "inputTokens" | "outputTokens">,
  price: TokenPrice,
): number {
  const costPerRequest =
    (line.inputTokens * price.input + line.outputTokens * price.output) /
    TOKENS_PER_PRICE_UNIT;
  return costPerRequest * line.requestsPerMonth;
}
