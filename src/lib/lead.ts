import { z } from "zod";

/** What the visitor asked for when they left their email. */
export const LEAD_KINDS = ["report", "call", "price-alert"] as const;

export const SPEND_BANDS = [
  "Under $1,000",
  "$1,000 to $10,000",
  "$10,000 to $50,000",
  "Over $50,000",
] as const;

export const leadSchema = z.object({
  reportId: z.string().min(1).max(20),
  kind: z.enum(LEAD_KINDS),
  email: z.email("Enter a valid email address").max(254).toLowerCase(),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
});

export type Lead = z.infer<typeof leadSchema>;
export type LeadKind = Lead["kind"];
