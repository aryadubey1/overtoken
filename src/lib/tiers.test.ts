import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MODELS } from "./pricing";
import { BENCHMARKS, tierFor } from "./tiers";
import { TASK_TYPES } from "./workload";

const doc = readFileSync("MODEL_TIERS.md", "utf8");
const cell = (score: number | null) => (score === null ? "–" : String(score));

describe("quality tiers", () => {
  it.each(MODELS)("$name has scores and tiers that match MODEL_TIERS.md", ({ id, name }) => {
    const { general, code, automation, terminal, longContext } = BENCHMARKS[id];
    const scores = [general, code, automation, terminal, longContext].map(cell);
    expect(doc).toContain(`| ${name} | ${scores.join(" | ")} |`);
    const tiers = TASK_TYPES.map((taskType) => tierFor(id, taskType));
    expect(doc).toContain(`| ${name} | ${tiers.join(" | ")} |`);
  });

  it("has at least one model in every usable tier for every task", () => {
    for (const taskType of TASK_TYPES) {
      const tiers = new Set(MODELS.map(({ id }) => tierFor(id, taskType)));
      expect([...tiers]).toEqual(expect.arrayContaining([1, 2, 3]));
    }
  });
});
