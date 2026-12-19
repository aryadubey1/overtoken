import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { intakeOutputSchema, parseIntake, type IntakeLine } from "@/lib/intake";
import { INTAKE_PROMPT, intakeMessage } from "@/lib/intake-prompt";
import type { Db } from "./db";
import { releaseSpend, reserveSpend } from "./limits";

const TIMEOUT_MS = 25_000;
const MAX_OUTPUT_TOKENS = 4_000;
/** Room for tokens the API adds around our text, such as the output schema rules. */
const HIDDEN_INPUT_TOKENS = 3_000;
/** Stays under the $5 limit even if a price in the table below is slightly off. */
const DAILY_CAP_USD = 4.5;

/** USD per 1M tokens. A model must be listed here, or we could not enforce the cap. */
const INTAKE_PRICES: Record<string, { input: number; output: number }> = {
  "claude-opus-5-5": { input: 4, output: 20 },
  "claude-sonnet-5-5": { input: 2, output: 10 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5 },
};
const DEFAULT_MODEL = "claude-opus-5-5";

export type IntakeFailure = "off" | "over_budget" | "failed" | "unclear";
export type IntakeResult = { lines: IntakeLine[] } | { failure: IntakeFailure };

export function intakeEnabled(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY) && process.env.INTAKE_ENABLED !== "false";
}

function intakeModel(): string {
  const wanted = process.env.INTAKE_MODEL;
  return wanted && wanted in INTAKE_PRICES ? wanted : DEFAULT_MODEL;
}

function costUsd(model: string, inputTokens: number, outputTokens: number): number {
  const price = INTAKE_PRICES[model];
  return (inputTokens * price.input + outputTokens * price.output) / 1_000_000;
}

const outputFormat = zodOutputFormat(intakeOutputSchema);

/** The most one call can cost. A token is at least one byte, so bytes are a safe ceiling. */
export function worstCaseUsd(model: string, message: string): number {
  const bytes = Buffer.byteLength(INTAKE_PROMPT + JSON.stringify(outputFormat) + message);
  return costUsd(model, bytes + HIDDEN_INPUT_TOKENS, MAX_OUTPUT_TOKENS);
}

export async function readDescription(
  db: Db,
  description: string,
  client?: Pick<Anthropic, "messages">,
): Promise<IntakeResult> {
  if (!client && !intakeEnabled()) return { failure: "off" };
  // Retries would spend money we have not set aside.
  const anthropic = client ?? new Anthropic({ maxRetries: 0, timeout: TIMEOUT_MS });

  const model = intakeModel();
  const message = intakeMessage(description);
  const reserved = worstCaseUsd(model, message);
  // Both calls use the same time, so a call that spans midnight settles on one day.
  const startedAt = Date.now();
  if (!(await reserveSpend(db, reserved, DAILY_CAP_USD, startedAt))) return { failure: "over_budget" };

  let response: Anthropic.Message;
  try {
    response = await anthropic.messages.create({
      model,
      max_tokens: MAX_OUTPUT_TOKENS,
      system: INTAKE_PROMPT,
      messages: [{ role: "user", content: message }],
      output_config: { effort: "low", format: outputFormat },
    });
  } catch (error) {
    // After a timeout we cannot know what was billed, so the money stays reserved.
    // A 4xx status means the request was turned away before any work was done.
    const status = error instanceof Anthropic.APIError ? error.status : undefined;
    if (status !== undefined && status < 500) await releaseSpend(db, reserved, startedAt);
    console.error("Intake call failed:", error instanceof Error ? error.name : "unknown");
    return { failure: "failed" };
  }

  const { usage } = response;
  const actual = costUsd(model, usage.input_tokens, usage.output_tokens);
  await releaseSpend(db, reserved - actual, startedAt);

  if (response.stop_reason !== "end_turn") return { failure: "failed" };
  const text = response.content.find((block) => block.type === "text")?.text ?? "";
  const lines = parseIntake(text, description);
  if (!lines) return { failure: "failed" };
  return lines.length > 0 ? { lines } : { failure: "unclear" };
}
