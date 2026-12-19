import { z } from "zod";
import { findModel } from "./pricing";

export const TASK_TYPES = [
  "chat",
  "extraction",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;

export const QUALITY_LEVELS = ["frontier", "good-enough", "cheapest"] as const;

const share = z.number().min(0).max(1);

/**
 * One line of a workload, for example "support chat on model A".
 * Both the manual form and the AI intake must produce this shape, so nothing
 * reaches the cost engine without passing these checks.
 */
export const workloadLineSchema = z.object({
  modelId: z.string().refine((id) => findModel(id) !== undefined, "Pick a model from the list"),
  requestsPerMonth: z.number().int().min(1).max(10_000_000_000),
  inputTokens: z.number().int().min(1).max(10_000_000),
  outputTokens: z.number().int().min(0).max(1_000_000),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_LEVELS),
  /** Share of input tokens that is the same prefix on every request (0 to 1). */
  repeatedPrefixShare: share,
  /** Share of requests that can wait up to 24 hours (0 to 1). */
  batchableShare: share,
  /** Already done today, so the report must not count it as a new saving. */
  alreadyCaching: z.boolean().default(false),
  alreadyBatching: z.boolean().default(false),
});

export const workloadSchema = z.array(workloadLineSchema).min(1).max(20);

export type TaskType = (typeof TASK_TYPES)[number];
export type QualityLevel = (typeof QUALITY_LEVELS)[number];
export type WorkloadLine = z.infer<typeof workloadLineSchema>;
export type Workload = z.infer<typeof workloadSchema>;
