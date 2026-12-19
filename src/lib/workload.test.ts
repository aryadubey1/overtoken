import { describe, expect, it } from "vitest";
import { workloadLineSchema, workloadSchema } from "./workload";

const validLine = {
  modelId: "gpt-6-luna",
  requestsPerMonth: 40_000,
  inputTokens: 3_000,
  outputTokens: 400,
  taskType: "chat",
  quality: "good-enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0,
  alreadyCaching: false,
  alreadyBatching: false,
};

describe("workload validation", () => {
  it("accepts a complete line", () => {
    expect(workloadLineSchema.parse(validLine)).toEqual(validLine);
  });

  it("rejects shares written as percentages", () => {
    const result = workloadLineSchema.safeParse({ ...validLine, repeatedPrefixShare: 60 });
    expect(result.success).toBe(false);
  });

  it("rejects numbers sent as text", () => {
    const result = workloadLineSchema.safeParse({ ...validLine, requestsPerMonth: "40k" });
    expect(result.success).toBe(false);
  });

  it("rejects a task type we do not price", () => {
    const result = workloadLineSchema.safeParse({ ...validLine, taskType: "image" });
    expect(result.success).toBe(false);
  });

  it("rejects a model we have no price for", () => {
    const result = workloadLineSchema.safeParse({ ...validLine, modelId: "gpt-99" });
    expect(result.success).toBe(false);
  });

  it("rejects an empty workload", () => {
    expect(workloadSchema.safeParse([]).success).toBe(false);
  });
});
