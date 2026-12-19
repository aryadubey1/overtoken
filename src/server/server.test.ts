import Anthropic from "@anthropic-ai/sdk";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Workload } from "@/lib/workload";
import { SCHEMA } from "./db";
import { readDescription, worstCaseUsd } from "./intake";
import { saveLead } from "./leads";
import { allowAttempt, RATE_LIMITS, releaseSpend, reserveSpend } from "./limits";
import { findReport, saveReport } from "./reports";

const db = new PGlite();
const now = Date.UTC(2026, 11, 19, 12);

const spent = async () => {
  const { rows } = await db.query<{ usd: string }>("SELECT usd FROM llm_spend");
  return Number(rows[0]?.usd ?? 0);
};

const workload: Workload = [
  {
    modelId: "gpt-6.3-astra",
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
];

beforeAll(() => db.exec(SCHEMA));
afterAll(() => db.close());
beforeEach(() => db.exec("TRUNCATE leads, reports, rate_limits, llm_spend CASCADE"));

describe("rate limits", () => {
  it("blocks after the limit and opens again in the next window", async () => {
    const { max, windowSeconds } = RATE_LIMITS.lead;
    for (let i = 0; i < max; i++) {
      expect(await allowAttempt(db, "lead", "1.2.3.4", now)).toBe(true);
    }
    expect(await allowAttempt(db, "lead", "1.2.3.4", now)).toBe(false);
    expect(await allowAttempt(db, "lead", "5.6.7.8", now)).toBe(true);
    expect(await allowAttempt(db, "lead", "1.2.3.4", now + windowSeconds * 1000)).toBe(true);
  });

  it("never stores the raw IP address", async () => {
    await allowAttempt(db, "lead", "1.2.3.4", now);
    const { rows } = await db.query<{ key: string }>("SELECT key FROM rate_limits");
    expect(rows[0].key).not.toContain("1.2.3.4");
  });
});

describe("daily spend cap", () => {
  it("refuses the call that would pass the cap, even with parallel requests", async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, () => reserveSpend(db, 1, 4.5, now)),
    );
    expect(results.filter(Boolean)).toHaveLength(4);
    expect(await spent()).toBe(4);
  });

  it("refuses a first call that is larger than the cap", async () => {
    expect(await reserveSpend(db, 5, 4.5, now)).toBe(false);
  });

  it("gives back unused money and starts fresh the next day", async () => {
    await reserveSpend(db, 4, 4.5, now);
    expect(await reserveSpend(db, 1, 4.5, now)).toBe(false);
    await releaseSpend(db, 3.5, now);
    expect(await reserveSpend(db, 1, 4.5, now)).toBe(true);
    expect(await reserveSpend(db, 4, 4.5, now + 24 * 60 * 60 * 1000)).toBe(true);
  });
});

describe("plain-English intake", () => {
  const description = "Support bot on GPT-6.3 Astra, about 40k chats a month.";
  const fakeClient = (create: () => Promise<unknown>) =>
    ({ messages: { create: vi.fn(create) } }) as unknown as Anthropic;
  const reply = (text: string, stop_reason = "end_turn") => ({
    content: [{ type: "text", text }],
    stop_reason,
    usage: { input_tokens: 2_000, output_tokens: 300 },
  });
  const { alreadyCaching, alreadyBatching, ...fields } = workload[0];
  const good = JSON.stringify({ lines: [{ ...fields, inferred: [], note: "" }] });

  it("returns checked lines and charges only what the call used", async () => {
    const result = await readDescription(db, description, fakeClient(async () => reply(good)));
    expect(result).toHaveProperty("lines.0.line", { ...fields, alreadyCaching, alreadyBatching });
    expect(await spent()).toBeCloseTo((2_000 * 4 + 300 * 20) / 1e6);
  });

  it("reports a failure when the answer does not fit the schema", async () => {
    const client = fakeClient(async () => reply('{"lines": "none"}'));
    expect(await readDescription(db, description, client)).toEqual({ failure: "failed" });
  });

  it("reports a failure when the answer was cut off", async () => {
    const client = fakeClient(async () => reply(good, "max_tokens"));
    expect(await readDescription(db, description, client)).toEqual({ failure: "failed" });
  });

  it("keeps the money reserved after a timeout, because the call may still be billed", async () => {
    const client = fakeClient(async () => {
      throw new Anthropic.APIConnectionTimeoutError();
    });
    expect(await readDescription(db, description, client)).toEqual({ failure: "failed" });
    expect(await spent()).toBeGreaterThan(0.05);
  });

  it("makes no call once the budget is gone", async () => {
    await reserveSpend(db, 4.5, 4.5);
    const client = fakeClient(async () => reply(good));
    expect(await readDescription(db, description, client)).toEqual({ failure: "over_budget" });
    expect(client.messages.create).not.toHaveBeenCalled();
  });

  it("is off without an API key", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    expect(await readDescription(db, description)).toEqual({ failure: "off" });
    vi.unstubAllEnvs();
  });

  it("keeps one call's worst case far below the daily cap", () => {
    expect(worstCaseUsd("claude-opus-5-5", "€".repeat(2_000))).toBeLessThan(0.25);
  });
});

describe("saved reports", () => {
  it("come back with the same numbers", async () => {
    const id = await saveReport(db, workload);
    const saved = await findReport(db, id);
    expect(saved?.report.lines[0].line).toEqual(workload[0]);
    expect(saved?.report.monthlySaving).toBeGreaterThan(0);
  });

  it("never include the email or company of the person who saved them", async () => {
    const id = await saveReport(db, workload);
    await saveLead(db, {
      reportId: id,
      kind: "call",
      email: "someone@example.com",
      company: "Secret Corp",
    });
    const publicView = JSON.stringify(await findReport(db, id));
    expect(publicView).not.toContain("someone@example.com");
    expect(publicView).not.toContain("Secret Corp");
  });

  it("return nothing for an id that does not exist or is not an id", async () => {
    expect(await findReport(db, "AAAAAAAAAAA")).toBeNull();
    expect(await findReport(db, "' OR 1=1 --")).toBeNull();
  });
});
