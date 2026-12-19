"use client";

import { z } from "zod";
import { createBrowserStore } from "./browser-store";
import { emptyDraft, type Draft } from "./draft";
import { INTAKE_FIELDS } from "./intake";
import { findModel } from "./pricing";
import { QUALITY_LEVELS, TASK_TYPES } from "./workload";

const draftsSchema: z.ZodType<Draft[]> = z
  .array(
    z.object({
      id: z.string(),
      modelId: z.string().refine((id) => findModel(id) !== undefined),
      requestsPerMonth: z.string(),
      inputTokens: z.string(),
      outputTokens: z.string(),
      taskType: z.enum(TASK_TYPES),
      quality: z.enum(QUALITY_LEVELS),
      repeatedPrefixShare: z.string(),
      batchableShare: z.string(),
      alreadyCaching: z.boolean(),
      alreadyBatching: z.boolean(),
      inferred: z.array(z.enum(INTAKE_FIELDS)),
      note: z.string(),
    }),
  )
  .min(1)
  .max(20);

export const draftStore = createBrowserStore<Draft[]>(
  "overtoken.workload.v1",
  [emptyDraft("first")],
  (value): value is Draft[] => draftsSchema.safeParse(value).success,
);

/** Ids of reports made in this browser, so their owner sees the save and share tools. */
export const ownReportsStore = createBrowserStore<string[]>(
  "overtoken.reports.v1",
  [],
  (value): value is string[] => z.array(z.string()).safeParse(value).success,
);
