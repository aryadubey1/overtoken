import type { LeverSavings } from "./engine";
import type { ModelSize } from "./pricing";
import type { Tier } from "./tiers";
import type { QualityLevel, TaskType } from "./workload";

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  extraction: "Classification or extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "Q&A over documents (RAG)",
  agentic: "Agent, several steps",
};

export const QUALITY_LABELS: Record<QualityLevel, string> = {
  frontier: "Must stay frontier",
  "good-enough": "Good enough is fine",
  cheapest: "Cheapest that works",
};

export const SIZE_LABELS: Record<ModelSize, string> = {
  flagship: "flagship",
  mid: "mid-tier",
  small: "smallest",
};

export const TIER_LABELS: Record<Tier, string> = {
  1: "Frontier",
  2: "Strong",
  3: "Workable",
  4: "Not recommended",
};

/** In the order the engine applies them. */
export const LEVERS: { key: keyof LeverSavings; label: string }[] = [
  { key: "downgrade", label: "Cheaper model" },
  { key: "routing", label: "Routing" },
  { key: "caching", label: "Prompt caching" },
  { key: "batch", label: "Batch pricing" },
];
