# Build log

Days 2 and 3 were drafted by Claude Code from the git history. Hours are left for Arya to fill in.

## Day 1 — 2026-12-17
**Hours worked:** 0
**Shipped today:** Nothing. I was finishing another assignment with an earlier deadline.
**Learned:** Nothing to report.
**Stuck on:** Nothing.
**Tomorrow:** Read the brief closely, set up the project and CI, and define the workload format.

## Day 2 — 2026-12-18
**Hours worked:** TODO (Arya)
**Shipped today:** Project setup, GitHub Actions for lint, types and tests, the workload format with validation, the list-price calculation, and sourced prices for 16 models from 6 providers.
**Learned:** DeepSeek charges more at weekday peak hours, so one price per model is not enough. We blend the two rates by hours in the week.
**Stuck on:** TODO (Arya)
**Tomorrow:** Quality tiers, the savings engine, the form and the report.

## Day 3 — 2026-12-19
**Hours worked:** TODO (Arya)
**Shipped today:** Quality tiers from public benchmarks, the cost engine, saved reports and leads in Postgres, rate limits and the daily spend cap, the plain-English intake, the form, the report page with link previews, the methodology page, the live deployment, and the first version of the documents.
**Learned:** Caching depends on traffic. With slow traffic the cached prompt expires before the next request, so the saving can be close to zero even when most of the input repeats.
**Stuck on:** The plain-English intake and the emails could not be tried for real, because there are no API keys yet.
**Tomorrow:** Hold the customer conversations, run the intake prompt against a live model, and change the product based on both.

## Assumptions

The brief leaves some things open. These are the choices made:

- **Submission week prices.** All prices are list prices checked on 18 and 19 December 2026, in USD, without taxes or private discounts.
- **Six providers:** OpenAI, Anthropic, Google, Mistral, DeepSeek, and open-weight models on Groq. DeepSeek and Groq are listed with two models each, because we found no separate mid-tier model to price.
- **"Good enough is fine"** allows tiers 1 and 2, and **"cheapest that works"** allows tiers 1 to 3. Tier 4 is never suggested.
- **Routing:** 30% of requests are easy. The reason is in `ARCHITECTURE.md`.
- **Traffic is spread over the month at random.** This decides how often a cached prompt is still alive.
- **Token counts stay the same** when switching models.
- **A month has 30 days** when a description gives a daily number.
- **"A hard daily spend cap"** is counted per UTC day, for all visitors together.
- **Starting from a bill:** the size of a typical request per task is our own rough guess, with no public source. The form marks each value as a guess. The numbers are in `src/lib/estimate.ts`.
- **Small savings** means under $50 a month or under 5% of the bill.
