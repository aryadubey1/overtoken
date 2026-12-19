import { describe, expect, it } from "vitest";
import {
  analyseLine,
  analyseWorkload,
  cacheHitRate,
  COMMITTED_DISCOUNT,
  EASY_REQUEST_SHARE,
  monthlyCost,
} from "./engine";
import { findModel, MODELS } from "./pricing";
import { tierFor } from "./tiers";
import { QUALITY_LEVELS, TASK_TYPES, type WorkloadLine } from "./workload";

const model = (id: string) => findModel(id)!;

function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    modelId: "claude-fable-5-2",
    requestsPerMonth: 1_000_000,
    inputTokens: 2_000,
    outputTokens: 500,
    taskType: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0,
    batchableShare: 0,
    alreadyCaching: false,
    alreadyBatching: false,
    ...overrides,
  };
}

const sumOfLevers = (levers: object) =>
  Object.values(levers).reduce((total: number, saving: number) => total + saving, 0);

describe("monthly cost", () => {
  it("equals list price when no lever applies", () => {
    // 2,000M input tokens x $8 + 500M output tokens x $40
    const cost = monthlyCost(line(), model("claude-fable-5-2"), { caching: true, batch: true });
    expect(cost).toBeCloseTo(36_000);
  });

  it("uses the provider's own cache prices, including the write fee on misses", () => {
    const cached = line({ repeatedPrefixShare: 0.5 });
    const cost = monthlyCost(cached, model("claude-fable-5-2"), { caching: true, batch: false });
    // 1,000M prefix tokens: 95% read at $0.20, 5% written at $10. The rest is list price.
    const prefix = 1_000 * (0.95 * 0.2 + 0.05 * 10);
    expect(cost).toBeCloseTo(prefix + 1_000 * 8 + 500 * 40);
  });

  it("does not cache when traffic is too slow to keep the entry alive", () => {
    const slow = line({ requestsPerMonth: 500, repeatedPrefixShare: 0.9 });
    const fable = model("claude-fable-5-2");
    expect(monthlyCost(slow, fable, { caching: true, batch: false })).toBeCloseTo(
      monthlyCost(slow, fable, { caching: false, batch: false }),
    );
  });

  it("does not cache a prefix below the provider's minimum", () => {
    // 600 prefix tokens: enough for Anthropic (512), not for OpenAI (1,024).
    const short = line({ repeatedPrefixShare: 0.3 });
    const saving = (id: string) =>
      monthlyCost(short, model(id), { caching: false, batch: false }) -
      monthlyCost(short, model(id), { caching: true, batch: false });
    expect(saving("claude-fable-5-2")).toBeGreaterThan(0);
    expect(saving("gpt-6.3-astra")).toBe(0);
  });

  it("halves only the share that can wait", () => {
    const cost = monthlyCost(line({ batchableShare: 0.4 }), model("claude-fable-5-2"), {
      caching: false,
      batch: true,
    });
    expect(cost).toBeCloseTo(36_000 * (0.6 + 0.4 * 0.5));
  });

  it("gives a request the cache price or the batch price, never both", () => {
    const both = line({ repeatedPrefixShare: 0.9, batchableShare: 1, outputTokens: 0 });
    const fable = model("claude-fable-5-2");
    const cacheOnly = monthlyCost(both, fable, { caching: true, batch: false });
    const batchOnly = monthlyCost(both, fable, { caching: false, batch: true });
    const allowed = monthlyCost(both, fable, { caching: true, batch: true });
    expect(allowed).toBeCloseTo(Math.min(cacheOnly, batchOnly));
  });

  it("keeps the cache hit rate between zero and the cap", () => {
    expect(cacheHitRate(1, 5)).toBeLessThan(0.001);
    expect(cacheHitRate(10_000_000_000, 120)).toBe(0.95);
  });
});

describe("levers", () => {
  it("never double-counts: levers add up to exactly the gap between the two bills", () => {
    for (const { id } of MODELS) {
      for (const taskType of TASK_TYPES) {
        for (const quality of QUALITY_LEVELS) {
          const report = analyseLine(
            line({ modelId: id, taskType, quality, repeatedPrefixShare: 0.7, batchableShare: 0.5 }),
          );
          expect(sumOfLevers(report.levers)).toBeCloseTo(report.currentCost - report.optimisedCost);
          expect(Math.min(...Object.values(report.levers))).toBeGreaterThanOrEqual(-1e-6);
          expect(report.optimisedCost).toBeGreaterThan(0);
        }
      }
    }
  });

  it("counts caching on the new model, not on the one being replaced", () => {
    const workload = line({ repeatedPrefixShare: 0.8 });
    const old = model("claude-fable-5-2");
    const savingOnOldModel =
      monthlyCost(workload, old, { caching: false, batch: false }) -
      monthlyCost(workload, old, { caching: true, batch: false });
    const report = analyseLine(workload);
    expect(report.modelId).not.toBe(old.id);
    expect(report.levers.caching).toBeLessThan(savingOnOldModel / 10);
  });

  it("does not sell automatic caching as a new saving", () => {
    const report = analyseLine(
      line({ modelId: "gpt-6-luna", quality: "cheapest", repeatedPrefixShare: 0.8 }),
    );
    expect(report.levers.caching).toBeCloseTo(0);
  });

  it("does not count batch or caching that the team already uses", () => {
    const report = analyseLine(
      line({
        quality: "cheapest",
        modelId: "claude-haiku-5-5",
        repeatedPrefixShare: 0.8,
        batchableShare: 0.5,
        alreadyCaching: true,
        alreadyBatching: true,
      }),
    );
    expect(report.levers.caching).toBeCloseTo(0);
    expect(report.levers.batch).toBeCloseTo(0);
  });
});

describe("recommendations", () => {
  it("only suggests models that meet the quality requirement", () => {
    for (const taskType of TASK_TYPES) {
      for (const [index, quality] of QUALITY_LEVELS.entries()) {
        const report = analyseLine(line({ taskType, quality }));
        expect(tierFor(report.modelId, taskType)).toBeLessThanOrEqual(index + 1);
        for (const option of report.options) {
          expect(option.tier).toBeLessThanOrEqual(index + 1);
        }
      }
    }
  });

  it("routes easy requests only when good enough is fine", () => {
    expect(analyseLine(line({ quality: "frontier" })).routeTo).toBeNull();
    expect(analyseLine(line({ taskType: "agentic" })).routeTo).toBeNull();
    const routed = analyseLine(line());
    expect(routed.routeTo).not.toBeNull();
    const main = monthlyCost(line(), model(routed.modelId), { caching: false, batch: false });
    expect(routed.levers.routing).toBeLessThan(main * EASY_REQUEST_SHARE);
  });

  it("skips models whose context window is too small for the prompt", () => {
    const report = analyseLine(
      line({ taskType: "extraction", quality: "cheapest", inputTokens: 200_000 }),
    );
    expect(report.options.map((option) => option.modelId)).not.toContain("openai/gpt-oss-120b");
  });

  it("keeps the current model when a switch would save little", () => {
    const report = analyseLine(line({ modelId: "gpt-6-luna", quality: "cheapest" }));
    expect(report.modelId).toBe("gpt-6-luna");
    expect(report.changes).toEqual([]);
  });
});

describe("a current model below the requested tier", () => {
  it("is kept and flagged, never replaced by something more expensive", () => {
    const report = analyseLine(line({ modelId: "gpt-6-luna", quality: "frontier" }));
    expect(report.modelId).toBe("gpt-6-luna");
    expect(report.reason).toContain("ranks below the tier you asked for");
  });
});

describe("whole workload", () => {
  it("reports a small saving honestly", () => {
    const report = analyseWorkload([line({ modelId: "gpt-6-luna", quality: "cheapest" })]);
    expect(report.verdict).toBe("small");
    expect(report.monthlySaving).toBeLessThan(50);
  });

  it("adds up the lines and keeps Meterline's discount out of the totals", () => {
    const report = analyseWorkload([line(), line({ taskType: "extraction", batchableShare: 1 })]);
    expect(report.currentMonthly).toBeCloseTo(72_000);
    expect(report.annualSaving).toBeCloseTo(report.monthlySaving * 12);
    expect(report.monthlySaving).toBeCloseTo(report.currentMonthly - report.optimisedMonthly);
    expect(report.committedSaving).toBeCloseTo(report.optimisedMonthly * COMMITTED_DISCOUNT);
    expect(report.verdict).toBe("large");
  });
});
