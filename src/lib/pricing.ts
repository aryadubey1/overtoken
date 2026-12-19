import type { TokenPrice } from "./cost";

export type ModelSize = "flagship" | "mid" | "small";

/** USD per 1 million tokens. `null` means the provider publishes no such price. */
export interface ModelRates extends TokenPrice {
  cachedInput: number | null;
  /** Price of the write that fills the cache. `null` means no write fee is listed. */
  cacheWrite: number | null;
}

export interface Model {
  id: string;
  name: string;
  provider: Provider;
  size: ModelSize;
  rates: ModelRates;
  /** Rates for the whole request once its input passes `aboveInputTokens`. */
  longContext?: { aboveInputTokens: number; rates: ModelRates };
  /** 0.5 means half price. `null` means the provider lists no batch discount. */
  batchDiscount: number | null;
  /** Largest prompt the model accepts, in tokens. */
  contextWindow: number;
}

export type Provider = "OpenAI" | "Anthropic" | "Google" | "Mistral" | "DeepSeek" | "Groq";

export interface CachePolicy {
  /** True when the provider caches repeated prefixes without any code change. */
  automatic: boolean;
  /** Shorter prefixes are never cached. */
  minTokens: number;
  /** How long an unused entry lives. Every hit restarts the clock. */
  lifetimeMinutes: number;
}

/** Sources and the two assumed values are in PRICING_SOURCES.md, "Caching rules". */
export const CACHE_POLICIES: Record<Provider, CachePolicy> = {
  OpenAI: { automatic: true, minTokens: 1_024, lifetimeMinutes: 30 },
  Anthropic: { automatic: false, minTokens: 512, lifetimeMinutes: 5 },
  Google: { automatic: true, minTokens: 4_096, lifetimeMinutes: 5 },
  Mistral: { automatic: false, minTokens: 64, lifetimeMinutes: 5 },
  DeepSeek: { automatic: true, minTokens: 1_024, lifetimeMinutes: 60 },
  Groq: { automatic: true, minTokens: 1_024, lifetimeMinutes: 120 },
};

function rates(
  input: number,
  output: number,
  cachedInput: number | null,
  cacheWrite: number | null,
): ModelRates {
  return { input, output, cachedInput, cacheWrite };
}

// DeepSeek charges double in peak hours: 7 hours a day, Monday to Friday.
// We assume traffic is spread evenly over the week and ignore holidays.
const DEEPSEEK_PEAK_SHARE = (7 * 5) / (24 * 7);

export function evenTrafficPrice(offPeak: number, peak: number): number {
  return offPeak * (1 - DEEPSEEK_PEAK_SHARE) + peak * DEEPSEEK_PEAK_SHARE;
}

/** Every number here is listed with its official source in PRICING_SOURCES.md. */
export const MODELS: readonly Model[] = [
  {
    id: "gpt-6.3-astra", name: "GPT-6.3 Astra", provider: "OpenAI", size: "flagship",
    rates: rates(8, 40, 0.4, 10),
    longContext: { aboveInputTokens: 272_000, rates: rates(16, 60, 0.8, 20) },
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
  },
  {
    id: "gpt-6.1-terra", name: "GPT-6.1 Terra", provider: "OpenAI", size: "mid",
    rates: rates(1, 5, 0.05, 1.25),
    longContext: { aboveInputTokens: 272_000, rates: rates(2, 7.5, 0.1, 2.5) },
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
  },
  {
    id: "gpt-6-luna", name: "GPT-6 Luna", provider: "OpenAI", size: "small",
    rates: rates(0.1, 0.5, 0.01, 0.125),
    longContext: { aboveInputTokens: 272_000, rates: rates(0.2, 0.75, 0.02, 0.25) },
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
  },
  {
    id: "claude-fable-5-2", name: "Claude Fable 5.2", provider: "Anthropic", size: "flagship",
    rates: rates(8, 40, 0.2, 10),
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
  },
  {
    id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", provider: "Anthropic", size: "mid",
    rates: rates(2, 10, 0.1, 2.5),
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
  },
  {
    id: "claude-haiku-5-5", name: "Claude Haiku 5.5", provider: "Anthropic", size: "small",
    rates: rates(0.1, 0.5, 0.01, 0.125),
    longContext: { aboveInputTokens: 100_000, rates: rates(0.5, 2.5, 0.05, 0.625) },
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
  },
  {
    id: "gemini-4-carbon", name: "Gemini 4 Carbon", provider: "Google", size: "flagship",
    rates: rates(4, 20, 0.2, null),
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
  },
  {
    id: "gemini-4-hydrogen", name: "Gemini 4 Hydrogen", provider: "Google", size: "mid",
    rates: rates(1.5, 7.5, 0.075, null),
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
  },
  {
    id: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite", provider: "Google", size: "small",
    rates: rates(0.3, 2.5, 0.03, null),
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
  },
  {
    id: "mistral-large-4-0", name: "Mistral Large 4", provider: "Mistral", size: "flagship",
    rates: rates(0.7, 2.1, 0.07, null),
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
  },
  {
    id: "mistral-small-4-0", name: "Mistral Small 4", provider: "Mistral", size: "mid",
    rates: rates(0.15, 0.6, 0.015, null),
    batchDiscount: 0.5,
    contextWindow: 256_000,
  },
  {
    id: "ministral-3-3b", name: "Ministral 3 (3B)", provider: "Mistral", size: "small",
    rates: rates(0.1, 0.1, 0.01, null),
    batchDiscount: 0.5,
    contextWindow: 256_000,
  },
  {
    id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", provider: "DeepSeek", size: "flagship",
    rates: rates(
      evenTrafficPrice(0.66, 1.32),
      evenTrafficPrice(1.98, 3.96),
      evenTrafficPrice(0.022, 0.044),
      null,
    ),
    batchDiscount: null,
    contextWindow: 1_000_000,
  },
  {
    id: "deepseek-flash", name: "DeepSeek V4.1 Flash", provider: "DeepSeek", size: "small",
    rates: rates(
      evenTrafficPrice(0.15, 0.3),
      evenTrafficPrice(0.6, 1.2),
      evenTrafficPrice(0.003, 0.006),
      null,
    ),
    batchDiscount: null,
    contextWindow: 1_000_000,
  },
  {
    id: "openai/gpt-oss-120b", name: "GPT OSS 120B on Groq", provider: "Groq", size: "flagship",
    rates: rates(0.33, 0.71, 0.165, null),
    batchDiscount: 0.5,
    contextWindow: 131_072,
  },
  {
    id: "openai/gpt-oss-20b", name: "GPT OSS 20B on Groq", provider: "Groq", size: "small",
    rates: rates(0.17, 0.36, 0.085, null),
    batchDiscount: 0.5,
    contextWindow: 131_072,
  },
];

export function findModel(id: string): Model | undefined {
  return MODELS.find((model) => model.id === id);
}

/** The rates that apply to a request of this size. */
export function ratesFor(model: Model, inputTokens: number): ModelRates {
  const { longContext } = model;
  return longContext && inputTokens > longContext.aboveInputTokens
    ? longContext.rates
    : model.rates;
}
