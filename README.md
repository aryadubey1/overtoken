# Overtoken

Overtoken is a free tool that shows a team what its LLM API workload costs, which cheaper models would still do the job, and how much caching, batching and routing would save. It is for engineers and founders whose API bill keeps growing while nobody has time to find out why. Every result has its own public link, so it can be sent to whoever pays the bill.

**Live:** https://overtoken.aryadubey.tech

**Example report:** https://overtoken.aryadubey.tech/r/1gEcBPYEUIg

**Demo video:** _TODO (Arya): record and add the link._

Built for a take-home assignment. Meterline, the company behind the tool in the brief, is fictional. The prices are real.

## Screenshots

The report, for the built-in example:

![Savings report with the yearly saving, a chart of each lever and a line-by-line breakdown](docs/screenshots/report.png)

| The form | On a phone | Link preview |
|---|---|---|
| ![Workload form](docs/screenshots/home.png) | ![Report on a phone](docs/screenshots/report-phone.png) | ![Preview image with the savings figure](docs/screenshots/link-preview.png) |

## Quick start

Needs Node 22 or newer. No database or API key is needed to try it.

```
npm install
npm run dev
```

Open http://localhost:3000. Without `DATABASE_URL`, development uses an embedded Postgres that writes to `.data/`.

```
npm run lint
npm run typecheck
npm test
npm run build
```

## Environment variables

| Name | Needed | What it does |
|---|---|---|
| `DATABASE_URL` | in production | Postgres connection. Tables are created on first use. |
| `SITE_URL` | in production, also at build time | Public address, used in emails and link previews |
| `HASH_SALT` | in production | Random text. IPs and emails in the rate-limit table are hashed with it. |
| `ANTHROPIC_API_KEY` | optional | Turns on the plain-English box. Without it, visitors get the form. |
| `INTAKE_ENABLED` | optional | `false` turns the plain-English box off even when there is a key |
| `INTAKE_MODEL` | optional | `claude-opus-5-5` (default), `claude-sonnet-5-5` or `claude-haiku-5-5` |
| `RESEND_API_KEY`, `EMAIL_FROM` | optional | Send the report link by email. Without them the lead is saved and the visitor is told to copy the link. |

## Deploy

Every push to `main` runs lint, type check and tests. If they pass, GitHub Actions connects to the server and runs [`deploy/build.sh`](deploy/build.sh), which builds the commit, switches to it, and goes back to the previous version if the new one does not answer. The service and nginx files are in [`deploy/`](deploy).

To run it elsewhere: set the variables above, run `npm run build`, copy `.next/static` to `.next/standalone/.next/static`, and start `node server.js` in `.next/standalone`. Put a proxy in front that sets `X-Real-IP`, because the rate limits trust it.

## Decisions

1. **The model choice comes first, caching second.** Caching the old model often looks like a bigger saving, but it disappears once you switch. We price each step on what the step before left over. The caching figure is smaller, and it is one you can actually get.
2. **Two discounts never land on the same request.** Some providers let you combine cache and batch prices. We give each request the cheaper of the two. This can understate a saving, which is a better mistake than overstating one.
3. **Token counts stay the same across models.** Models split text differently and some think longer, so this is wrong by some amount. We found no public data that would let us correct it per task, so we say so on every report instead of adding a made-up factor.
4. **The AI only fills in the form.** It never sees a price or suggests a model. If the AI is off, slow, wrong or out of budget, the visitor loses a shortcut and nothing else.
5. **The visitor's browser holds the draft; the server holds the report.** Drafts stay in local storage, so there is no account and nothing to clean up. Reports are stored as finished results, so a shared link keeps showing the same numbers after prices change. The cost is that old reports go stale.

## What is not finished

- **Price alerts:** we store the sign-up, but nothing sends the alert yet.
- **Plain-English box:** built and tested with made-up answers. It has not been run against a live model, so it is switched off on the live site until there is a key.
- **Email:** built, but needs a Resend key. Until then the site tells visitors to copy the link.
- **Choosing a first model:** the tool starts from the model you use today. Someone who has not started yet gets less from it.
- **Bonus features:** none were built.

## More

[Architecture](ARCHITECTURE.md) · [Prices](PRICING_SOURCES.md) · [Quality tiers](MODEL_TIERS.md) · [Prompts](PROMPTS.md) · [Tests](TESTS.md) · [Build log](BUILD_LOG.md) · [Retro](RETRO.md) · [Go to market](GTM.md) · [Unit economics](UNIT_ECONOMICS.md) · [Customer conversations](CUSTOMER_CONVERSATIONS.md) · [Landing copy](LANDING_COPY.md) · [Metrics](METRICS.md)
