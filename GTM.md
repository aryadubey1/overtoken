# Go to market

Everything here is a plan. Numbers are targets or guesses, not results.

## Who it is for

The **first platform or backend lead at a Series A or B software company with 20 to 100 people**, whose product has had an LLM feature live for six months or more. They chose the model at launch, they own the API account, and they have no FinOps team. Their company spends $10,000 to $60,000 a month on LLM APIs: enough to hurt, not enough for anyone to own it.

Not for: hobby projects (nothing to save) or large enterprises (they already negotiate prices).

## The moment they need it

The monthly invoice arrives, it is up by a third, and the CFO or founder asks "why, and can we cut it?" in Slack. They search for:

- "reduce openai api costs"
- "claude api cost calculator"
- "gpt cheaper alternative for classification"
- "prompt caching worth it"
- "openai batch api savings"

A second moment: a provider launches a cheaper model, and someone asks "should we switch?"

This is why the report has its own link. They need something to paste under the CFO's question.

## Where they are

- Hacker News, mainly pricing and model launch threads
- Reddit: r/LLMDevs, r/ExperiencedDevs, r/devops
- Discord and Slack: Latent Space, MLOps Community, and the developer servers of the model providers
- Newsletters: TLDR AI, Latent Space, The Pragmatic Engineer
- X and LinkedIn posts by engineers who share their own API bills

## First 100 users in 30 days, no budget

"User" means someone who finished a report with their own numbers.

| Days | What | Target |
|---|---|---|
| 1–7 | Find 60 people who posted in public about a high LLM bill. Work out a report from the numbers **they already published** and send the link: "I ran your numbers, is this right?" One message each, no follow-up spam. | 20 |
| 8–12 | Write "We priced the same workload on 16 models". The finding is the post; the tool is one link at the end. Share it where the rules allow. | 15 |
| 13–14 | Show HN on a weekday morning, US time. Lead with the honest part: it tells you when there is nothing to save. Stay in the comments all day and fix wrong prices within the hour. | 45 |
| 15–30 | When a provider changes a price or launches a model, publish what it does to three typical bills the same day. Answer old "how do I cut costs" threads with a worked report, not a bare link. | 15 |
| All | People forward reports to whoever pays the bill | 5 |

These targets assume an ordinary Show HN, not a front-page one. If it fails, the plan still reaches about 55, and I would repeat week 1 with 60 more people.

## The channel only Meterline has

**A monthly routing index.** Meterline's gateway sees which requests a small model handled well and which had to go back to a large one. With customers' permission and only as totals, it can publish "share of requests a small model could handle, by task". Anyone can copy a price table. Nobody without a gateway has this number.

It also fixes the weakest part of this tool. We assume 30% of requests are easy because we have no better figure. The index would replace that guess with a measured one, and every article quoting it would link back to the calculator.

## A good first week

Counting from the Show HN day:

- 300 visits
- 60 finished reports (20%)
- 9 reports showing over $1,000 a month in savings (15%)
- 6 shared links opened by someone else
- 1 call requested
- At least 5 people telling us a price or tier is wrong

The last one matters. If nobody argues with the numbers, nobody checked them, and nobody will move a production workload because of them.
