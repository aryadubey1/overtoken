# Architecture

```mermaid
flowchart TD
  V[Visitor] -->|describes workload| I["/api/intake"]
  I -->|reserve money first| S[(llm_spend)]
  I --> L[Claude, structured output]
  L --> C{Schema and text checks}
  C -->|pass| F[Form, guesses marked]
  C -->|fail, slow, off or over budget| F
  V -->|or types numbers| F
  F -->|visitor checks and submits| R["/api/reports"]
  R --> E["Cost engine (plain code)"]
  P[Prices and tiers in code] --> E
  E --> D[(reports)]
  D --> U["/r/id public page"]
  D --> O[Link preview image]
  U -->|leaves email| A["/api/leads"]
  A --> M[(leads)]
  A --> X[Resend email]
```

## From plain English to a report

1. The visitor types a description of up to 2,000 characters. `/api/intake` checks its length and the visitor's hourly limit, then sets aside the most this call could cost.
2. Claude answers in a fixed JSON shape. Our code then checks the sense of it: known model, whole positive numbers, shares between 0 and 1. If the LLM claims a number was stated but it is not in the text, we mark it as a guess.
3. The lines fill the form. Guessed fields are marked and nothing is priced yet.
4. The visitor fixes what is wrong and submits. `/api/reports` validates the form values again, because a browser can send anything.
5. The engine works out the report. It is a pure function: same input and same prices, same output. No AI is involved.
6. The input and result are saved under a random id, and the visitor lands on `/r/<id>`. The public page reads only the `reports` table. Emails and company names are in `leads`, which that page never queries.

If the database is down at step 5, the browser runs the same engine and shows the report without a link. The main promise still holds.

## The cost engine

Levers are applied in this order. Each saving is the bill before the step minus the bill after it, so they always add up to the total.

| Step | Why here |
|---|---|
| 1. Cheaper model | It changes the price every later step works on |
| 2. Routing | It decides which requests stay on that model |
| 3. Caching | Priced on the models actually in use |
| 4. Batch | Applies to what can wait; a request gets the cache price or the batch price, never both |
| Meterline's 20% | Taken off what is left, shown apart, never in the total |

**Why we route 30%.** The [RouteLLM paper](https://arxiv.org/abs/2406.18665) cut costs by more than half in some tests while keeping most of the quality. Those tests used a trained router and benchmark questions. We have not measured the visitor's traffic, so we assume far less, skip agents (one weak step can spoil the run), and only do it when "good enough is fine".

**How often the cache hits.** A cached prefix expires. With requests arriving at random, the chance it is still there is `1 − e^(−requests per cache lifetime)`. We cap it at 95%. Slow traffic therefore gets little or no caching benefit. Providers that cache by themselves are treated as already caching, so we do not sell it as a new saving.

**When we say nothing.** A switch must save at least 10%. Under $50 a month or under 5%, the report says the setup is already lean.

## Why this stack

- **Next.js and React.** The report needs a server-rendered page and a preview image made from the same data, because link previews do not run JavaScript. Next.js does both in one project. The form is the only part with much browser code.
- **TypeScript and zod.** One schema checks the form, the API and the LLM's answer, and gives the types.
- **Postgres.** The spend cap must hold when many requests arrive together. One SQL statement checks and updates the total, which is hard to do safely in a file or in memory.
- **Own server.** We already run one with Postgres, so there is no cold start and no extra account. The trade-off is that we look after it ourselves.
- **Tailwind, no component library.** The design is a printed bill, and ready-made cards would work against it.

## Keeping LLM cost and time bounded

| Limit | Value | When it is hit |
|---|---|---|
| Description | 2,000 characters | The box says so and the server refuses longer text |
| Tries per IP | 10 an hour | A message asks the visitor to wait or use the form |
| Output | 4,000 tokens | A cut-off answer counts as failed; the form stays |
| Time | 25 seconds, no retries | Same |
| Money | $4.50 a UTC day, all visitors together | AI stops until the next day; the form stays |

The cap is below the $5 limit to leave room for error. Money is set aside **before** each call at its worst case, then the unused part is returned. Counting afterwards would let parallel calls pass the cap together. After a timeout we keep the full amount reserved, because the call may still be billed.

Other limits: 30 reports and 5 email sign-ups an hour per IP, and 3 emails a day to any one address, so the form cannot flood someone's inbox. IPs and emails in the limits table are stored only as salted hashes.

## At 10,000 reports a day

That is about 7 a minute on average, perhaps 100 in a busy minute after a launch. The engine is simple arithmetic and one Postgres can take the writes, so most of this design would stay. What would change, in order:

1. **The LLM budget breaks first.** At $4.50 a day, only a small part of 10,000 visitors could use the plain-English box. I would switch to the cheapest model that passes `npm run eval:intake`, cache the fixed prompt, and raise the cap on purpose, with an alert.
2. **Preview images.** They are drawn on request. Reports never change, so I would put them and the report pages behind a CDN and keep them for good.
3. **Email goes through a queue.** Today the visitor waits for Resend. A jobs table with a worker would also give us retries.
4. **Two app servers** behind a load balancer. Limits and spend are already in Postgres, so nothing in memory has to move.
5. **Old data.** Delete reports with no lead and no visits after some months, which needs visit counts first.
6. **Prices move to the database** with a date on each, so a price change needs no deploy and alerts can compare old with new.
