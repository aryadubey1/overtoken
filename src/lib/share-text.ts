import type { Report } from "./engine";
import { percent, usd } from "./format";

/** One line for link previews and posts. Says so when there is nothing to save. */
export function headlineFor({
  verdict,
  annualSaving,
  monthlySaving,
  currentMonthly,
}: Report): string {
  return verdict === "small"
    ? "This LLM setup is already lean"
    : `${usd(annualSaving)} a year off this LLM bill, ${percent(monthlySaving / currentMonthly)} less`;
}
