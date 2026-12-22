# Tests

Run everything:

```
npm install
npm test
```

Run one file: `npx vitest run src/lib/engine.test.ts`

No database, network or API key is needed. Server tests use an embedded Postgres, and the LLM is replaced by a stand-in. There are 102 tests in 11 files, because some run once per model. GitHub Actions runs them on every push to `main`.

| File | What it covers |
|---|---|
| `src/lib/engine.test.ts` | **Cost engine, 18 tests.** List price, caching with write fees and expiry, batch, routing, which models may be suggested, small savings reported honestly. Double-counting is covered by "never double-counts: levers add up to exactly the gap between the two bills", "counts caching on the new model, not on the one being replaced", and "gives a request the cache price or the batch price, never both". |
| `src/lib/estimate.test.ts` | A monthly bill becomes a workload that costs the same, on every model and task. Bad amounts are refused. |
| `src/lib/top-change.test.ts` | The one change at the top of the report is the biggest saving, and is left out when there is none |
| `src/lib/waste.test.ts` | The waste examples on the report: half the calls, half the input, several lines, and a model that has left the list |
| `src/lib/intake.test.ts` | **LLM answers.** Valid answers pass. Broken JSON, unknown models, impossible numbers and too many lines are refused. A value that is not in the visitor's text is marked as a guess even if the LLM says it was stated. The prompt in `PROMPTS.md` matches the code. |
| `src/server/server.test.ts` | Rate limits, the daily spend cap (parallel calls, next day, timeout), LLM failures and cut-off answers, saved reports, and that a public report never contains the email or company |
| `src/lib/workload.test.ts` | Validation of a workload line |
| `src/lib/draft.test.ts` | Turning typed form values into a workload and back, and naming the fields to fix |
| `src/lib/pricing.test.ts` | At least six providers, caching and batch data on each model, long-context rates, DeepSeek's peak and off-peak blend |
| `src/lib/tiers.test.ts` | Scores and tiers in the code match `MODEL_TIERS.md`, and no task is left without a model |
| `src/lib/cost.test.ts` | The basic price calculation |

## Not covered by automated tests

- The prompt against a live model. `npm run eval:intake` does this by hand. It needs an API key and costs a few cents.
- The pages in a browser. They were checked with a script at desktop and phone width, including bad input, reload, sharing and an accessibility scan with axe. That script is not part of this repo.
