import { describe, expect, it } from "vitest";
import { monthlyListCost } from "./cost";

// Round numbers for easy checking by hand. Not a real model's price.
const price = { input: 2, output: 10 };

describe("monthlyListCost", () => {
  it("charges input and output tokens at their own rates", () => {
    const line = { requestsPerMonth: 1_000, inputTokens: 1_000, outputTokens: 500 };
    // 1M input tokens x $2 + 0.5M output tokens x $10
    expect(monthlyListCost(line, price)).toBeCloseTo(7);
  });

  it("charges only for input when there is no output", () => {
    const line = { requestsPerMonth: 1_000, inputTokens: 1_000, outputTokens: 0 };
    expect(monthlyListCost(line, price)).toBeCloseTo(2);
  });
});
