# Customer conversations

> **NOT FINISHED. Two of three conversations are done.**
> Arya has to hold three real conversations, 10–15 minutes each, with people who pay for LLM APIs, and fill these in. Nothing here may be invented. 150–300 words each.

## Questions to ask

1. Tell me about the last time you looked at your LLM bill. What made you look?
2. Which model do you use for what, and when did you choose it?
3. Have you tried a cheaper model, caching or batch? What happened?
4. (Show them the tool with their own numbers.) What do you not believe here?
5. Who else would have to agree before you changed anything?

## Conversation 1

- **Name or initials:** A.
- **Role:** Senior software engineer, mostly backend. Owns billing and integrations services.
- **Company stage:** About 200 people, around 45 of them in engineering
- **Monthly LLM spend, roughly:** $30 to $40 of their own money. Work usage is on the company account, amount not shared.
- **Date:** 2026-12-22, held over text because they preferred it

**Notes:** A. pays for two APIs. Claude is the main one, for coding, a script that summarises pull requests and a bot that sorts error logs. OpenAI is for embeddings and for comparing outputs. At work, one bill came in at nearly three times the usual. Someone had added an AI review step to CI. It ran on every commit instead of once per pull request, and sent whole files instead of the diff. Finding it took most of a day. They split the keys by project afterwards. A. did not try the tool, because the usage is company data and they would have to ask before putting it into an outside tool.

**Quotes:**

> "nobody really tracks who's using what until the bill looks weird."

> "everything ran through one shared API key, so all we could see was one big number."

> "The API was working perfectly, and I was paying for every 'failure'."

> "I'd want to see where the prices come from, and whether it catches waste like our CI mess, because switching models wouldn't have fixed that one."

**Most surprising thing:** Neither of their bad bills came from the wrong model. Both came from calls that should not have happened.

**What it changed in the product:** The report now has a "Check for waste first" section, a link to the price sources next to the headline, and the form says that rough or made-up numbers are fine.

## Conversation 2

- **Name or initials:** Y.
- **Role:** Founder, handles sales and support. A contractor does most of the development, about 15 hours a week.
- **Company stage:** Around 60 paying customers, mostly small online shops, on a flat $49 a month
- **Monthly LLM spend, roughly:** About $340 last month, up from under $200 in the summer
- **Date:** 2026-12-22, held over text

**Notes:** Y. runs a support bot on OpenAI. They tried a cheaper model for about a week. It handled simple questions, then told a shopper they had 90 days to return something when the policy was 30. The shop owner had to honour it, Y. refunded the shop's month, and they switched back the same day. In September the bill jumped because the bot sent the whole chat history with every message. It now sends about the last 10. Y. absorbs the AI cost and cannot see cost per customer. They would switch for $150 or more a month, starting with a few easy-going shops, if the contractor says it is not much work. Y. tried the tool and got stuck on the token fields.

**Quotes:**

> "input tokens per request?? no idea. I know I pay 340 bucks, why can't I just type that."

> "'your bill is probably too high', you don't know that lol, feels like an ad."

> "what I actually want to know is will the cheap one tell someone they have 90 days to return stuff."

> "what bugged me is I only found out when the card got charged"

**Most surprising thing:** Price is not what stops them. One wrong answer about returns cost more trust than the saving is worth.

**What it changed in the product:** Visitors can now type their monthly bill and we guess the rest. The headline no longer claims the bill is too high. The report starts with one change to make, and has a short list for testing risky questions before switching.

## Conversation 3

- **Name or initials:** TODO
- **Role:** TODO
- **Company stage:** TODO
- **Monthly LLM spend, roughly:** TODO
- **Date:** TODO

**Notes:** TODO

**Quotes (at least 3, word for word):** TODO

**Most surprising thing:** TODO

**What it changed in the product:** TODO
