import { findModel, MODELS, type Model } from "./pricing";
import type { QualityLevel, TaskType } from "./workload";

/** 1 is frontier, 2 is strong, 3 is workable, 4 is not recommended for the task. */
export type Tier = 1 | 2 | 3 | 4;

/**
 * Public scores from Artificial Analysis at each model's default effort level.
 * `null` means no published score. MODEL_TIERS.md has the source for each row.
 */
export interface BenchmarkScores {
  /** Progress Index v1: general ability, one scale across old and new tests. */
  general: number;
  /** FrontierCode-AA 2.0, share of tasks solved. */
  code: number | null;
  /** AutomationBench-AA, partial credit on multi-step office tasks. */
  automation: number | null;
  /** Terminal-Bench 4.1, share of tasks solved. */
  terminal: number | null;
  /** AA-LCR, accuracy on questions about very long documents. */
  longContext: number | null;
}

function scores(
  general: number,
  code: number | null,
  automation: number | null,
  terminal: number | null,
  longContext: number | null,
): BenchmarkScores {
  return { general, code, automation, terminal, longContext };
}

export const BENCHMARKS: Record<string, BenchmarkScores> = {
  "gpt-6.3-astra": scores(357, 0.448, 0.713, 0.606, null),
  "gpt-6.1-terra": scores(330, 0.345, 0.568, 0.318, 0.807),
  "gpt-6-luna": scores(299, 0.128, 0.354, 0.025, 0.783),
  "claude-fable-5-2": scores(359, 0.491, 0.686, 0.601, 0.833),
  "claude-sonnet-5-5": scores(334, 0.255, 0.496, 0.439, 0.78),
  "claude-haiku-5-5": scores(308, 0.161, 0.282, 0.152, 0.773),
  "gemini-4-carbon": scores(353, 0.395, 0.767, 0.616, null),
  "gemini-4-hydrogen": scores(344, 0.363, 0.786, 0.561, null),
  "gemini-3.5-flash-lite": scores(273, 0.06, 0.341, 0.01, 0.76),
  "mistral-large-4-0": scores(311, 0.15, 0.588, 0.247, null),
  "mistral-small-4-0": scores(220, 0, 0.006, 0, 0.497),
  "ministral-3-3b": scores(152, null, null, 0, 0.17),
  "deepseek-v4-pro": scores(306, 0.167, 0.39, 0.061, 0.793),
  "deepseek-flash": scores(330, 0.269, 0.744, 0.525, null),
  "openai/gpt-oss-120b": scores(240, 0, 0, 0, 0.52),
  "openai/gpt-oss-20b": scores(218, null, null, 0, 0.347),
};

const atLeast = (score: number | null, minimum: number) => score !== null && score >= minimum;

// Cut-offs sit in the widest gaps between neighbouring models. The frontier bar
// is the same for every text task, so "must stay frontier" never gets looser.
const FRONTIER_GENERAL = 340;

function generalTier({ general }: BenchmarkScores): Tier {
  if (general >= FRONTIER_GENERAL) return 1;
  if (general >= 320) return 2;
  if (general >= 260) return 3;
  return 4;
}

const TIER_RULES: Record<TaskType, (scores: BenchmarkScores) => Tier> = {
  chat: generalTier,
  rag: generalTier,
  // Short, well-defined output: smaller models hold up, so tiers 2 and 3 go lower.
  extraction: ({ general }) => {
    if (general >= FRONTIER_GENERAL) return 1;
    if (general >= 260) return 2;
    if (general >= 200) return 3;
    return 4;
  },
  summarisation: ({ general, longContext }) => {
    if (general >= FRONTIER_GENERAL) return 1;
    if (general >= 260) return 2;
    return atLeast(longContext, 0.45) ? 3 : 4;
  },
  code: ({ code }) => {
    if (atLeast(code, 0.36)) return 1;
    if (atLeast(code, 0.25)) return 2;
    return atLeast(code, 0.12) ? 3 : 4;
  },
  agentic: ({ automation, terminal }) => {
    if (atLeast(automation, 0.65) && atLeast(terminal, 0.55)) return 1;
    if (atLeast(automation, 0.45) && atLeast(terminal, 0.2)) return 2;
    return atLeast(automation, 0.28) ? 3 : 4;
  },
};

export const LOWEST_TIER_ALLOWED: Record<QualityLevel, Tier> = {
  frontier: 1,
  "good-enough": 2,
  cheapest: 3,
};

export function tierFor(modelId: string, taskType: TaskType): Tier {
  const benchmark = BENCHMARKS[modelId];
  if (!benchmark) throw new Error(`No benchmark scores for ${modelId}`);
  return TIER_RULES[taskType](benchmark);
}

/** Models good enough for the task that also accept a prompt of this size. */
export function eligibleModels(
  taskType: TaskType,
  quality: QualityLevel,
  promptTokens: number,
): Model[] {
  return MODELS.filter(
    (model) =>
      model.contextWindow >= promptTokens &&
      tierFor(model.id, taskType) <= LOWEST_TIER_ALLOWED[quality],
  );
}

/** The score we show when comparing two models on a task. */
export function headlineScore(modelId: string, taskType: TaskType): string {
  const benchmark = BENCHMARKS[modelId];
  if (!findModel(modelId) || !benchmark) return "no score";
  const percent = (value: number | null) =>
    value === null ? "no score" : `${Math.round(value * 100)}%`;
  if (taskType === "code") return percent(benchmark.code);
  if (taskType === "agentic") return percent(benchmark.automation);
  return String(benchmark.general);
}

export const HEADLINE_BENCHMARK: Record<TaskType, string> = {
  chat: "Progress Index",
  rag: "Progress Index",
  extraction: "Progress Index",
  summarisation: "Progress Index",
  code: "FrontierCode",
  agentic: "AutomationBench",
};
