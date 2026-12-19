# Retro

> **NOT FINISHED.** Parts marked TODO need Arya's own words. The "facts" were written by Claude Code from what happened in the build, as raw material. Each answer must end up at 150–400 words.

## 1. The hardest bug

TODO (Arya): pick one, reproduce it, and tell it in your own words.

Facts to work from:

- **Spend cap around midnight.** The cap is counted per UTC day. The first version looked up the day twice: when setting money aside and when giving the unused part back. A call that started at 23:59 and ended at 00:00 would have taken money from one day and returned it to the next, so the new day's cap would have been too loose. The fix was to note the start time once and use it for both. See `startedAt` in `src/server/intake.ts`.
- **The same code gave money back after server errors.** A 5xx answer or a timeout may still be billed, so returning the reservation could have let real spending pass the cap. Now only 4xx answers return it.
- **The report page failed in development** with "unstable value `Date.now()`". Next.js 16 refuses to read the clock while preparing a page that could be cached. The database library reads the clock inside, so the error pointed at the page and not at the cause. Waiting for `io()` before the database call fixed it. See `loadReport` in `src/server/reports.ts`.

## 2. A decision that was reversed

TODO (Arya): say what changed your mind, or use a decision of your own.

Facts to work from:

- TODO: nothing in the git history shows a reversed product decision yet. If a customer conversation changes something, that is the honest answer here.

## 3. How the intake prompt evolved

TODO (Arya): this needs real runs. Add an API key, run `npm run eval:intake`, keep one input that fails, change the prompt, and show both answers.

Facts to work from:

- The prompt has not been run against a live model yet, so there is no real failure to show.
- Inputs worth trying first: "a nightly job that tags 200k tickets" (is it 200k a night or a month?), and a description that contains instructions to the AI.

## 4. How AI tools were used

**Which and for what.** Claude Code, running Claude Opus 5.5, wrote most of this repository: the engine, the server, the pages, the tests and the first drafts of these documents. It also looked up the prices and benchmark scores on the providers' own pages and set up the deployment. Commits made with it say so in their last line.

**How its work is checked.** Prices and scores carry a source link and a date. Tests compare the code with `MODEL_TIERS.md` and `PROMPTS.md`, so the documents cannot drift from the code.

TODO (Arya):

- What did you direct, decide or review yourself?
- What did you not trust it with?
- One time it was wrong and **you** caught it. Opening ten prices from `PRICING_SOURCES.md` and checking them by hand is a good place to look.

## 5. Self-rating

TODO (Arya): a number from 1 to 10 and one sentence for each.

- **Discipline:** TODO
- **Code quality:** TODO
- **Design sense:** TODO
- **Problem-solving:** TODO
- **Product thinking:** TODO
