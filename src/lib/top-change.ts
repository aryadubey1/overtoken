import type { LeverSavings, LineReport, Report } from "./engine";
import { LEVERS, TASK_LABELS } from "./labels";
import { findModel } from "./pricing";

export interface TopChange {
  action: string;
  monthlySaving: number;
}

const modelName = (id: string | null) => (id && findModel(id)?.name) || "a smaller model";

const ACTIONS: Record<keyof LeverSavings, (line: LineReport) => string> = {
  downgrade: (line) => `move it to ${modelName(line.modelId)}`,
  routing: (line) => `send the easy requests to ${modelName(line.routeTo)}`,
  caching: () => "cache the part of the prompt that repeats",
  batch: () => "use the batch price for requests that can wait",
};

/** The single biggest saving in the report, for readers who will only do one thing. */
export function topChange(report: Report): TopChange | null {
  let best: TopChange | null = null;
  for (const [index, line] of report.lines.entries()) {
    for (const { key } of LEVERS) {
      const monthlySaving = line.levers[key];
      if (monthlySaving < 0.01 || monthlySaving <= (best?.monthlySaving ?? 0)) continue;
      const name = `${TASK_LABELS[line.line.taskType]} (line ${index + 1})`;
      best = { action: `${name}: ${ACTIONS[key](line)}`, monthlySaving };
    }
  }
  return best;
}
