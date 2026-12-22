import { describe, expect, it } from "vitest";
import { analyseWorkload } from "./engine";
import { lineFromBill } from "./estimate";
import { topChange } from "./top-change";

const line = lineFromBill(
  {
    modelId: "claude-fable-5-2",
    taskType: "chat",
    quality: "good-enough",
    alreadyCaching: false,
    alreadyBatching: false,
  },
  2_000,
)!;

describe("top change", () => {
  it("names the biggest single saving", () => {
    const report = analyseWorkload([line]);
    const top = topChange(report)!;
    expect(top.monthlySaving).toBe(Math.max(...Object.values(report.lines[0].levers)));
    expect(top.action).toContain("Chat (line 1)");
  });

  it("says nothing when there is no saving", () => {
    const report = analyseWorkload([line]);
    report.lines[0].levers = { downgrade: 0, routing: 0, caching: 0, batch: 0 };
    expect(topChange(report)).toBeNull();
  });
});
