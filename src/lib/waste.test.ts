import { describe, expect, it } from "vitest";
import { analyseWorkload } from "./engine";
import { wasteCheck } from "./waste";
import type { WorkloadLine } from "./workload";

const LINE: WorkloadLine = {
  modelId: "claude-fable-5-2",
  requestsPerMonth: 1_000_000,
  inputTokens: 2_000,
  outputTokens: 500,
  taskType: "code",
  quality: "good-enough",
  repeatedPrefixShare: 0,
  batchableShare: 0,
  alreadyCaching: false,
  alreadyBatching: false,
};

describe("waste check", () => {
  it("prices half the calls and half the input on the model used today", () => {
    // Today: 2,000M input tokens x $8 + 500M output tokens x $40 = $36,000
    const waste = wasteCheck(analyseWorkload([LINE]));
    expect(waste.halfTheCalls).toBeCloseTo(18_000);
    expect(waste.halfTheInput).toBeCloseTo(8_000);
  });

  it("adds up every line", () => {
    const one = wasteCheck(analyseWorkload([LINE]));
    const two = wasteCheck(analyseWorkload([LINE, LINE]));
    expect(two.halfTheCalls).toBeCloseTo(one.halfTheCalls * 2);
    expect(two.halfTheInput).toBeCloseTo(one.halfTheInput * 2);
  });

  it("skips a model that is no longer on the list", () => {
    const report = analyseWorkload([LINE]);
    report.lines[0].line = { ...LINE, modelId: "retired-model" };
    expect(wasteCheck(report)).toEqual({ halfTheCalls: 0, halfTheInput: 0 });
  });
});
