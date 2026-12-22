import { monthlyListCost } from "./cost";
import { CACHE_POLICIES, findModel, ratesFor, type Model } from "./pricing";
import {
  eligibleModels,
  HEADLINE_BENCHMARK,
  headlineScore,
  LOWEST_TIER_ALLOWED,
  tierFor,
  type Tier,
} from "./tiers";
import type { Workload, WorkloadLine } from "./workload";

/** Share of requests we assume a router can send to a small model. See ARCHITECTURE.md. */
export const EASY_REQUEST_SHARE = 0.3;
/** Meterline's committed-use discount, taken off whatever is left to pay. */
export const COMMITTED_DISCOUNT = 0.2;
/** Testing a new model costs engineering time, so ignore small wins. */
const MIN_SWITCH_SAVING_SHARE = 0.1;
const MIN_ROUTING_SAVING = 50;
/** Even a busy cache misses sometimes: evictions, deploys, prompt edits. */
const MAX_CACHE_HIT_RATE = 0.95;

const MINUTES_PER_MONTH = (365 / 12) * 24 * 60;

export interface Treatment {
  caching: boolean;
  batch: boolean;
}

/**
 * Chance that a cached prefix is still alive when the next request arrives.
 * Assumes requests arrive at random times spread over the month.
 */
export function cacheHitRate(requestsPerMonth: number, lifetimeMinutes: number): number {
  const requestsPerLifetime = (requestsPerMonth / MINUTES_PER_MONTH) * lifetimeMinutes;
  return Math.min(1 - Math.exp(-requestsPerLifetime), MAX_CACHE_HIT_RATE);
}

/** Cost with the repeated prefix cached, or the plain cost when caching would not help. */
function cachedCost(line: WorkloadLine, model: Model): number {
  const rates = ratesFor(model, line.inputTokens);
  const standard = monthlyListCost(line, rates);
  const policy = CACHE_POLICIES[model.provider];
  const prefixTokens = line.inputTokens * line.repeatedPrefixShare;
  if (rates.cachedInput === null || prefixTokens < policy.minTokens) return standard;

  const hitRate = cacheHitRate(line.requestsPerMonth, policy.lifetimeMinutes);
  const missPrice = rates.cacheWrite ?? rates.input;
  const prefixPrice = hitRate * rates.cachedInput + (1 - hitRate) * missPrice;
  const saving =
    ((rates.input - prefixPrice) * prefixTokens * line.requestsPerMonth) / 1_000_000;
  return standard - Math.max(saving, 0);
}

/**
 * Monthly cost of a line on a model. A request gets the cache price or the batch
 * price, never both, because not every provider lets the two stack.
 */
export function monthlyCost(line: WorkloadLine, model: Model, treatment: Treatment): number {
  const standard = (part: WorkloadLine) =>
    monthlyListCost(part, ratesFor(model, part.inputTokens));
  const live = (part: WorkloadLine) =>
    treatment.caching ? cachedCost(part, model) : standard(part);

  const allLive = live(line);
  if (!treatment.batch || model.batchDiscount === null || line.batchableShare === 0) {
    return allLive;
  }
  const waiting = withRequests(line, line.batchableShare);
  const urgent = withRequests(line, 1 - line.batchableShare);
  const splitCost = live(urgent) + standard(waiting) * (1 - model.batchDiscount);
  return Math.min(allLive, splitCost);
}

function withRequests(line: WorkloadLine, share: number): WorkloadLine {
  return { ...line, requestsPerMonth: line.requestsPerMonth * share };
}

export interface LeverSavings {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
}

export interface ModelOption {
  modelId: string;
  monthlyCost: number;
  tier: Tier;
  tradeOff: string;
  recommended: boolean;
}

export interface LineReport {
  line: WorkloadLine;
  currentCost: number;
  currentTier: Tier;
  optimisedCost: number;
  modelId: string;
  /** Set when a share of easy requests should go to a smaller model. */
  routeTo: string | null;
  levers: LeverSavings;
  changes: string[];
  reason: string;
  options: ModelOption[];
}

export type Verdict = "large" | "moderate" | "small";

export interface Report {
  lines: LineReport[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySaving: number;
  annualSaving: number;
  levers: LeverSavings;
  /** Extra monthly saving from a Meterline commitment. Never part of the totals above. */
  committedSaving: number;
  verdict: Verdict;
}

interface Plan {
  model: Model;
  routeTo: Model | null;
  /** Cost after each lever, in the order they are applied. */
  steps: { switched: number; routed: number; cached: number; batched: number };
}

const ALL_LEVERS: Treatment = { caching: true, batch: true };

function costOnModels(
  line: WorkloadLine,
  model: Model,
  routeTo: Model | null,
  treatment: Treatment,
): number {
  if (!routeTo) return monthlyCost(line, model, treatment);
  return (
    monthlyCost(withRequests(line, 1 - EASY_REQUEST_SHARE), model, treatment) +
    monthlyCost(withRequests(line, EASY_REQUEST_SHARE), routeTo, treatment)
  );
}

/** What the team already does today. Automatic caching counts as already done. */
export function currentTreatment(line: WorkloadLine, model: Model): Treatment {
  return {
    caching: line.alreadyCaching || CACHE_POLICIES[model.provider].automatic,
    batch: line.alreadyBatching,
  };
}

function cheapest(models: Model[], cost: (model: Model) => number): Model | null {
  return models.reduce<Model | null>(
    (best, model) => (best === null || cost(model) < cost(best) ? model : best),
    null,
  );
}

/**
 * Routing keeps hard requests on the main model, so it only fits "good enough":
 * "must stay frontier" rules it out, and "cheapest" is on a small model already.
 * Agent steps build on each other, so one weak step can spoil the whole run.
 */
function findRoute(line: WorkloadLine, main: Model, today: Treatment): Model | null {
  if (line.quality !== "good-enough" || line.taskType === "agentic") return null;
  const small = cheapest(
    eligibleModels(line.taskType, "cheapest", line.inputTokens + line.outputTokens),
    (model) => monthlyCost(line, model, ALL_LEVERS),
  );
  if (!small || small.id === main.id) return null;

  const saves = (treatment: Treatment) =>
    costOnModels(line, main, null, treatment) - costOnModels(line, main, small, treatment);
  return saves(ALL_LEVERS) >= MIN_ROUTING_SAVING && saves(today) >= 0 ? small : null;
}

function planFor(line: WorkloadLine, model: Model, today: Treatment): Plan {
  const routeTo = findRoute(line, model, today);
  return {
    model,
    routeTo,
    steps: {
      switched: costOnModels(line, model, null, today),
      routed: costOnModels(line, model, routeTo, today),
      cached: costOnModels(line, model, routeTo, { ...today, caching: true }),
      batched: costOnModels(line, model, routeTo, ALL_LEVERS),
    },
  };
}

export function analyseLine(line: WorkloadLine): LineReport {
  const current = findModel(line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const today = currentTreatment(line, current);
  const currentCost = monthlyCost(line, current, today);
  const eligible = eligibleModels(
    line.taskType,
    line.quality,
    line.inputTokens + line.outputTokens,
  );

  const stay = planFor(line, current, today);
  let best = stay;
  for (const model of eligible) {
    const plan = planFor(line, model, today);
    const worthTesting =
      plan.steps.batched <= stay.steps.batched - currentCost * MIN_SWITCH_SAVING_SHARE;
    if (
      worthTesting &&
      plan.steps.switched <= currentCost &&
      plan.steps.batched < best.steps.batched
    ) {
      best = plan;
    }
  }

  const { switched, routed, cached, batched } = best.steps;
  const levers: LeverSavings = {
    downgrade: currentCost - switched,
    routing: switched - routed,
    caching: routed - cached,
    batch: cached - batched,
  };

  return {
    line,
    currentCost,
    currentTier: tierFor(current.id, line.taskType),
    optimisedCost: batched,
    modelId: best.model.id,
    routeTo: best.routeTo?.id ?? null,
    levers,
    changes: describeChanges(line, best, levers),
    reason: explain(line, current, best, levers),
    options: topOptions(line, current, best.model, eligible),
  };
}

export function analyseWorkload(workload: Workload): Report {
  const lines = workload.map(analyseLine);
  const sum = (pick: (line: LineReport) => number) =>
    lines.reduce((total, line) => total + pick(line), 0);

  const currentMonthly = sum((line) => line.currentCost);
  const optimisedMonthly = sum((line) => line.optimisedCost);
  const monthlySaving = currentMonthly - optimisedMonthly;
  return {
    lines,
    currentMonthly,
    optimisedMonthly,
    monthlySaving,
    annualSaving: monthlySaving * 12,
    levers: {
      downgrade: sum((line) => line.levers.downgrade),
      routing: sum((line) => line.levers.routing),
      caching: sum((line) => line.levers.caching),
      batch: sum((line) => line.levers.batch),
    },
    committedSaving: optimisedMonthly * COMMITTED_DISCOUNT,
    verdict: verdictFor(monthlySaving, currentMonthly),
  };
}

function verdictFor(monthlySaving: number, currentMonthly: number): Verdict {
  if (monthlySaving > 1_000) return "large";
  const alreadyEfficient = monthlySaving < currentMonthly * 0.05;
  return monthlySaving < 50 || alreadyEfficient ? "small" : "moderate";
}

const matters = (saving: number) => saving >= 0.01;

function describeChanges(line: WorkloadLine, plan: Plan, levers: LeverSavings): string[] {
  const changes: string[] = [];
  if (plan.model.id !== line.modelId) changes.push(`Move to ${plan.model.name}`);
  if (plan.routeTo) {
    changes.push(`Route ${EASY_REQUEST_SHARE * 100}% easy requests to ${plan.routeTo.name}`);
  }
  if (matters(levers.caching)) changes.push("Cache the repeated prefix");
  if (matters(levers.batch)) changes.push("Batch what can wait");
  return changes;
}

const TIER_REQUIREMENT = {
  frontier: "still ranks in the frontier tier",
  "good-enough": "ranks in the strong tier or better",
  cheapest: "is the cheapest that still ranks as workable",
} as const;

function explain(
  line: WorkloadLine,
  current: Model,
  plan: Plan,
  levers: LeverSavings,
): string {
  if (plan.model.id !== current.id) {
    return `${plan.model.name} ${TIER_REQUIREMENT[line.quality]} for this task and costs less at your volume.`;
  }
  if (tierFor(current.id, line.taskType) > LOWEST_TIER_ALLOWED[line.quality]) {
    return `${current.name} ranks below the tier you asked for on this task. Moving up would cost more, so we only looked at how you pay for it.`;
  }
  if (plan.routeTo) {
    return `${current.name} fits your hard requests, but the easy ones do not need it.`;
  }
  if (matters(levers.caching)) {
    return `${current.name} is a good fit. You pay full price for a prefix it has already read.`;
  }
  if (matters(levers.batch)) {
    return `${current.name} is a good fit. Requests that can wait qualify for the batch price.`;
  }
  return `Keep ${current.name}. We found no change worth the effort of testing it.`;
}

const PROVIDER_NOTES: Partial<Record<Model["provider"], string>> = {
  DeepSeek: "No batch discount, and weekday peak hours cost double.",
  Groq: "Open weights, so you can move it to another host.",
  Google: "Cache hits are automatic but not guaranteed.",
  Mistral: "Caching needs a cache key on each request.",
  Anthropic: "Caching needs a marker in your prompt.",
  OpenAI: "Caching is automatic, with a small fee for each write.",
};

function topOptions(
  line: WorkloadLine,
  current: Model,
  recommended: Model,
  eligible: Model[],
): ModelOption[] {
  const benchmark = HEADLINE_BENCHMARK[line.taskType];
  const currentScore = headlineScore(current.id, line.taskType);
  return eligible
    .map((model) => ({ model, cost: monthlyCost(line, model, ALL_LEVERS) }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, 3)
    .map(({ model, cost }) => ({
      modelId: model.id,
      monthlyCost: cost,
      tier: tierFor(model.id, line.taskType),
      tradeOff:
        model.id === current.id
          ? "You use this today, so there is nothing to re-test."
          : `${benchmark}: ${headlineScore(model.id, line.taskType)}, yours has ${currentScore}. ${PROVIDER_NOTES[model.provider]}`,
      recommended: model.id === recommended.id,
    }));
}
