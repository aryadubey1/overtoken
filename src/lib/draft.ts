import { lineFromBill } from "./estimate";
import type { IntakeField, IntakeLine } from "./intake";
import { MODELS } from "./pricing";
import {
  workloadLineSchema,
  type QualityLevel,
  type TaskType,
  type WorkloadLine,
} from "./workload";

/** A line as the visitor types it. Numbers stay text and shares are percentages. */
export interface Draft {
  id: string;
  modelId: string;
  requestsPerMonth: string;
  inputTokens: string;
  outputTokens: string;
  taskType: TaskType;
  quality: QualityLevel;
  repeatedPrefixShare: string;
  batchableShare: string;
  alreadyCaching: boolean;
  alreadyBatching: boolean;
  /** Fields the intake guessed and the visitor has not changed yet. */
  inferred: IntakeField[];
  note: string;
}

export type DraftErrors = Partial<Record<IntakeField, string>>;

export function emptyDraft(id: string): Draft {
  return {
    id,
    modelId: MODELS[0].id,
    requestsPerMonth: "",
    inputTokens: "",
    outputTokens: "",
    taskType: "chat",
    quality: "good-enough",
    repeatedPrefixShare: "0",
    batchableShare: "0",
    alreadyCaching: false,
    alreadyBatching: false,
    inferred: [],
    note: "",
  };
}

const asPercent = (share: number) => String(Math.round(share * 1000) / 10);

export function draftFromLine(line: WorkloadLine, id: string): Draft {
  return {
    ...emptyDraft(id),
    ...line,
    requestsPerMonth: String(line.requestsPerMonth),
    inputTokens: String(line.inputTokens),
    outputTokens: String(line.outputTokens),
    repeatedPrefixShare: asPercent(line.repeatedPrefixShare),
    batchableShare: asPercent(line.batchableShare),
  };
}

export function draftFromIntake({ line, inferred, note }: IntakeLine, id: string): Draft {
  return { ...draftFromLine(line, id), inferred, note };
}

/** Fills in the sizes for someone who only knows what they pay. Null when the bill is unusable. */
export function draftFromBill(draft: Draft, bill: string): Draft | null {
  const line = lineFromBill(draft, toNumber(bill.replace("$", "")));
  if (!line) return null;
  return {
    ...draftFromLine(line, draft.id),
    inferred: [
      "requestsPerMonth",
      "inputTokens",
      "outputTokens",
      "repeatedPrefixShare",
      "batchableShare",
    ],
    note: "We started from your bill and guessed the size of a typical request for this task. Your real numbers will differ, so check them against your provider's usage page.",
  };
}

/** People paste "40,000" and "40 000", so separators are fine. Anything else is not a number. */
function toNumber(text: string): number {
  const digits = text.replace(/[,\s_]/g, "");
  return digits === "" ? NaN : Number(digits);
}

const MESSAGES: Record<IntakeField, string> = {
  modelId: "Pick a model from the list.",
  requestsPerMonth: "Enter a whole number from 1 to 10 billion.",
  inputTokens: "Enter a whole number from 1 to 10,000,000.",
  outputTokens: "Enter a whole number from 0 to 1,000,000.",
  taskType: "Pick a task.",
  quality: "Pick a quality level.",
  repeatedPrefixShare: "Enter a percentage from 0 to 100.",
  batchableShare: "Enter a percentage from 0 to 100.",
};

export function checkDraft(
  draft: Draft,
): { line: WorkloadLine; errors: null } | { line: null; errors: DraftErrors } {
  const parsed = workloadLineSchema.safeParse({
    ...draft,
    requestsPerMonth: toNumber(draft.requestsPerMonth),
    inputTokens: toNumber(draft.inputTokens),
    outputTokens: toNumber(draft.outputTokens),
    repeatedPrefixShare: toNumber(draft.repeatedPrefixShare) / 100,
    batchableShare: toNumber(draft.batchableShare) / 100,
  });
  if (parsed.success) return { line: parsed.data, errors: null };

  const errors: DraftErrors = {};
  for (const { path } of parsed.error.issues) {
    const field = path[0] as IntakeField;
    errors[field] = MESSAGES[field];
  }
  return { line: null, errors };
}

const EXAMPLE: WorkloadLine[] = [
  {
    modelId: "claude-fable-5-2",
    requestsPerMonth: 40_000,
    inputTokens: 3_000,
    outputTokens: 400,
    taskType: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0.6,
    batchableShare: 0,
    alreadyCaching: false,
    alreadyBatching: false,
  },
  {
    modelId: "claude-fable-5-2",
    requestsPerMonth: 200_000,
    inputTokens: 600,
    outputTokens: 50,
    taskType: "extraction",
    quality: "cheapest",
    repeatedPrefixShare: 0.5,
    batchableShare: 1,
    alreadyCaching: false,
    alreadyBatching: false,
  },
];

export const exampleDrafts = (): Draft[] =>
  EXAMPLE.map((line, index) => draftFromLine(line, `example-${index}`));
