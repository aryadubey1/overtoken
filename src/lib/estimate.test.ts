import { describe, expect, it } from "vitest";
import { analyseLine } from "./engine";
import { lineFromBill } from "./estimate";
import { MODELS } from "./pricing";
import { TASK_TYPES } from "./workload";

const KNOWN = { quality: "good-enough", alreadyCaching: false, alreadyBatching: false } as const;

describe("estimate from a monthly bill", () => {
  it("gives a workload that costs what the visitor pays, on every model and task", () => {
    for (const { id: modelId } of MODELS) {
      for (const taskType of TASK_TYPES) {
        const line = lineFromBill({ ...KNOWN, modelId, taskType }, 340);
        expect(line, `${modelId} ${taskType}`).not.toBeNull();
        expect(Math.abs(analyseLine(line!).currentCost - 340)).toBeLessThan(1);
      }
    }
  });

  it("refuses a bill that is not a positive amount", () => {
    const known = { ...KNOWN, modelId: MODELS[0].id, taskType: "chat" } as const;
    for (const bill of [0, -5, NaN, Infinity]) expect(lineFromBill(known, bill)).toBeNull();
  });
});
