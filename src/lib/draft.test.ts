import { describe, expect, it } from "vitest";
import { checkDraft, draftFromLine, emptyDraft, exampleDrafts } from "./draft";

describe("form values", () => {
  it("turns percentages into shares and accepts separators in numbers", () => {
    const { line } = checkDraft({
      ...emptyDraft("a"),
      requestsPerMonth: "40,000",
      inputTokens: "3 000",
      outputTokens: "400",
      repeatedPrefixShare: "60",
    });
    expect(line).toMatchObject({
      requestsPerMonth: 40_000,
      inputTokens: 3_000,
      repeatedPrefixShare: 0.6,
    });
  });

  it("names every field that needs fixing", () => {
    const { errors } = checkDraft({
      ...emptyDraft("a"),
      requestsPerMonth: "-5",
      inputTokens: "lots",
      batchableShare: "140",
    });
    expect(Object.keys(errors ?? {}).sort()).toEqual([
      "batchableShare",
      "inputTokens",
      "outputTokens",
      "requestsPerMonth",
    ]);
  });

  it("survives a round trip from a checked line to the form and back", () => {
    for (const draft of exampleDrafts()) {
      const { line } = checkDraft(draft);
      expect(checkDraft(draftFromLine(line!, "b")).line).toEqual(line);
    }
  });
});
