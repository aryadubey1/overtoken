import { z } from "zod";
import { findModel, MODELS } from "./pricing";
import { QUALITY_LEVELS, TASK_TYPES, workloadLineSchema, type WorkloadLine } from "./workload";

export const MAX_DESCRIPTION_LENGTH = 2_000;
const MAX_INTAKE_LINES = 8;

export const descriptionSchema = z.object({
  description: z
    .string()
    .trim()
    .min(15, "Tell us a little more about your workload")
    .max(MAX_DESCRIPTION_LENGTH, `Keep it under ${MAX_DESCRIPTION_LENGTH} characters`),
});

export const INTAKE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "taskType",
  "quality",
  "repeatedPrefixShare",
  "batchableShare",
] as const;

export type IntakeField = (typeof INTAKE_FIELDS)[number];

const [firstModelId, ...otherModelIds] = MODELS.map((model) => model.id);

/** What we ask the LLM for. Ranges are left out here because `parseIntake` checks them. */
export const intakeOutputSchema = z.object({
  lines: z.array(
    z.object({
      modelId: z.enum([firstModelId, ...otherModelIds]),
      requestsPerMonth: z.number(),
      inputTokens: z.number(),
      outputTokens: z.number(),
      taskType: z.enum(TASK_TYPES),
      quality: z.enum(QUALITY_LEVELS),
      repeatedPrefixShare: z.number(),
      batchableShare: z.number(),
      inferred: z.array(z.enum(INTAKE_FIELDS)),
      note: z.string(),
    }),
  ),
});

const checkedLineSchema = workloadLineSchema.extend({
  inferred: z.array(z.enum(INTAKE_FIELDS)),
  note: z.string().transform((note) => note.trim().slice(0, 200)),
});

export interface IntakeLine {
  line: WorkloadLine;
  inferred: IntakeField[];
  note: string;
}

const MULTIPLIERS: Record<string, number> = {
  k: 1e3,
  thousand: 1e3,
  lakh: 1e5,
  m: 1e6,
  million: 1e6,
  b: 1e9,
  billion: 1e9,
  "%": 0.01,
};

/** Every number in the text, so "40k" gives 40000 and "60%" gives 0.6. */
export function numbersIn(text: string): number[] {
  const pattern = /(\d[\d,]*(?:\.\d+)?)\s*(thousand|million|billion|lakh|[kmb](?![a-z])|%)?/gi;
  return [...text.matchAll(pattern)].map(
    ([, digits, unit]) =>
      Number(digits.replaceAll(",", "")) * (unit ? MULTIPLIERS[unit.toLowerCase()] : 1),
  );
}

const letters = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * The LLM says which values it guessed, but we do not take its word for it:
 * a number or model name that is not in the user's text is always a guess.
 */
function isInText(field: IntakeField, line: WorkloadLine, text: string): boolean {
  if (field === "taskType" || field === "quality") return true;
  if (field === "modelId") {
    const name = findModel(line.modelId)?.name ?? line.modelId;
    return letters(text).includes(letters(name));
  }
  const value = line[field];
  return numbersIn(text).some((found) => Math.abs(found - value) <= value * 0.005);
}

/** Returns null when the answer breaks any rule. The caller then shows the manual form. */
export function parseIntake(raw: string, description: string): IntakeLine[] | null {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const parsed = z
    .object({ lines: z.array(checkedLineSchema).max(MAX_INTAKE_LINES) })
    .safeParse(json);
  if (!parsed.success) return null;

  return parsed.data.lines.map(({ inferred, note, ...line }) => ({
    line,
    note,
    inferred: INTAKE_FIELDS.filter(
      (field) => inferred.includes(field) || !isInText(field, line, description),
    ),
  }));
}
