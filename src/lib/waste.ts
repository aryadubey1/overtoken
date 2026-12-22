import { currentTreatment, monthlyCost, type Report } from "./engine";
import { findModel } from "./pricing";
import type { WorkloadLine } from "./workload";

export interface WasteCheck {
  /** Monthly cost that would go away with half the requests. */
  halfTheCalls: number;
  /** Monthly cost that would go away with half the input tokens. */
  halfTheInput: number;
}

/**
 * What waste would cost at today's prices. The engine cannot see retries or
 * oversized prompts, so these are examples and never count as savings.
 */
export function wasteCheck(report: Report): WasteCheck {
  const savedBy = (change: (line: WorkloadLine) => Partial<WorkloadLine>) =>
    report.lines.reduce((total, { line }) => {
      const model = findModel(line.modelId);
      // A saved report can name a model that has left the list since.
      if (!model) return total;
      const today = currentTreatment(line, model);
      const less = { ...line, ...change(line) };
      return total + monthlyCost(line, model, today) - monthlyCost(less, model, today);
    }, 0);

  return {
    halfTheCalls: Math.max(savedBy((line) => ({ requestsPerMonth: line.requestsPerMonth / 2 })), 0),
    halfTheInput: Math.max(savedBy((line) => ({ inputTokens: line.inputTokens / 2 })), 0),
  };
}
