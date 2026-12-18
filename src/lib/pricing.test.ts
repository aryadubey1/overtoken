import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { evenTrafficPrice, findModel, MODELS, ratesFor } from "./pricing";

const sources = readFileSync("PRICING_SOURCES.md", "utf8");

describe("price table", () => {
  it("covers at least six providers", () => {
    expect(new Set(MODELS.map((model) => model.provider)).size).toBeGreaterThanOrEqual(6);
  });

  // DeepSeek is left out because the engine blends its two published prices.
  it.each(MODELS.filter((model) => model.provider !== "DeepSeek"))(
    "$name matches PRICING_SOURCES.md",
    ({ name, rates }) => {
      expect(sources).toContain(`- ${name}: input $${rates.input} / output $${rates.output} per`);
    },
  );

  it("switches to long-context rates only above the limit", () => {
    const haiku = findModel("claude-haiku-5-5")!;
    expect(ratesFor(haiku, 100_000).input).toBe(0.1);
    expect(ratesFor(haiku, 100_001).input).toBe(0.5);
  });

  it("blends DeepSeek peak and off-peak prices by hours in the week", () => {
    // 35 of 168 hours are peak, at double price.
    expect(evenTrafficPrice(1, 2)).toBeCloseTo(1 + 35 / 168);
  });
});
