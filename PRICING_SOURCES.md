# Pricing sources

List prices in USD, read from each provider's own pages. The engine uses exactly these numbers, and a test checks that the input and output prices here match the code (DeepSeek is the exception, explained below).

## OpenAI
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Prompt caching, Astra: write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Prompt caching, Terra: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Prompt caching, Luna: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Long context, above 272,000 input tokens (input / output / cache write / cache read): Astra $16 / $60 / $20 / $0.8, Terra $2 / $7.5 / $2.5 / $0.1, Luna $0.2 / $0.75 / $0.25 / $0.02 — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Batch: 50% off — https://developers.openai.com/api/docs/pricing — checked 2026-12-18

Cache writes use the default 30-minute lifetime.

## Anthropic
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Prompt caching, Fable: write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Prompt caching, Sonnet: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Prompt caching, Haiku: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Haiku 5.5 with prompts above 100,000 tokens: input $0.5, output $2.5, cache write $0.625, cache read $0.05 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Batch: 50% off — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18

Cache writes use the 5-minute lifetime.

## Google
- Gemini 4 Carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Gemini 4 Hydrogen: input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Prompt caching, Carbon: no write fee today / read $0.2 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Prompt caching, Hydrogen: no write fee today / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Prompt caching, Flash-Lite: read $0.03 per 1M tokens, plus storage at $1 per 1M tokens per hour — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Batch: 50% off — https://aistudio.google.com/docs/pricing — checked 2026-12-18

Two limits to know about:
- From 12 January 2027, Gemini 4 cache writes will cost 1.25x the input price. The engine uses today's prices.
- The engine does not model the Flash-Lite storage fee yet.

Google also sells Gemini 3.1 Flash-Lite for less ($0.25 / $1.5). We list 3.5 because it is the newest Flash-Lite we found.

## Mistral
- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/models/mistral-large-4-0 — checked 2026-12-18
- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Ministral 3 (3B): input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Prompt caching, Large 4: no write fee listed / read $0.07 per 1M tokens — https://docs.mistral.ai/models/mistral-large-4-0 — checked 2026-12-18
- Batch: 50% off — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-18

- Prompt caching, Small 4: no write fee listed / read $0.015 per 1M tokens — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-19
- Prompt caching, Ministral 3: no write fee listed / read $0.01 per 1M tokens — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-19

The pricing table lists no separate cached price for Small 4 or Ministral 3. The caching guide says cached tokens cost 10% of the input price unless the pricing page lists another number, so we use 10%. Mistral 5 Flash and Nano are left out because they are still in public preview.

## DeepSeek
- DeepSeek V4 Pro: input $0.66 off-peak, $1.32 peak / output $1.98 off-peak, $3.96 peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek V4.1 Flash: input $0.15 off-peak, $0.3 peak / output $0.6 off-peak, $1.2 peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- Prompt caching, Pro: no write fee listed / read $0.022 off-peak, $0.044 peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- Prompt caching, Flash: no write fee listed / read $0.003 off-peak, $0.006 peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- Batch: none listed

Peak hours are 01:00-04:00 and 06:00-10:00 UTC, Monday to Friday. That is 35 of 168 hours a week, so the engine charges a blend: 79% off-peak and 21% peak. This assumes even traffic. DeepSeek lists only two models, so it has no mid-tier here.

## Groq (hosted open-weight models)
- GPT OSS 120B on Groq: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
- GPT OSS 20B on Groq: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
- Prompt caching: no write fee / read at 50% of the input price — https://console.groq.com/docs/prompt-caching — checked 2026-12-18
- Batch: 50% off, and it does not stack with caching — https://console.groq.com/docs/batch — checked 2026-12-18

Groq shows "Contact Sales" for its Llama models, so they are left out: every price here must be public.

## Caching rules

The engine also needs to know when a cache works at all. "Automatic" means the provider caches repeated prefixes without a code change, so we never report that as a new saving for someone already on that provider.

| Provider | Automatic | Shortest prefix | Lifetime used | Source (checked 2026-12-19) |
|---|---|---|---|---|
| OpenAI | yes | 1,024 tokens | 30 min | https://developers.openai.com/api/docs/guides/prompt-caching |
| Anthropic | no, needs `cache_control` | 512 tokens | 5 min | https://platform.claude.com/docs/en/build-with-claude/prompt-caching |
| Google | yes | 4,096 tokens | 5 min (assumed) | https://ai.google.dev/gemini-api/docs/caching |
| Mistral | no, needs `prompt_cache_key` | 64 tokens | 5 min (assumed) | https://docs.mistral.ai/inference/conversations/advanced/prompt-caching |
| DeepSeek | yes | 1,024 tokens (assumed) | 1 hour | https://api-docs.deepseek.com/guides/kv_cache |
| Groq | yes | 1,024 tokens | 2 hours | https://console.groq.com/docs/prompt-caching |

Where a provider gives no guaranteed number we use a short one, which makes our caching savings smaller, not larger. Google promises no window today and a 5-minute minimum from January 2027. Groq says 128 to 1,024 tokens depending on the model, so we use the top of that range. DeepSeek says entries clear "within a few hours to a few days", so one hour is on the safe side.

Context windows (largest prompt each model accepts) come from each model's page on https://artificialanalysis.ai/models, checked 2026-12-19.
