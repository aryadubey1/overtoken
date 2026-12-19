# Model tiers

The engine may only suggest a cheaper model if its tier is good enough for the task. Tiers come from public scores and fixed cut-offs, not opinion. The rules are in `src/lib/tiers.ts`, and a test fails if this file and the code disagree.

| Tier | Meaning | Allowed when the user picks |
|---|---|---|
| 1 | Frontier | any setting |
| 2 | Strong | "good enough is fine" or "cheapest that works" |
| 3 | Workable | "cheapest that works" only |
| 4 | Not recommended for this task | never suggested |

## Tiers per task

| Model | Chat | Extraction | Summarisation | Code | RAG / Q&A | Agentic |
|---|---|---|---|---|---|---|
| GPT-6.3 Astra | 1 | 1 | 1 | 1 | 1 | 1 |
| GPT-6.1 Terra | 2 | 2 | 2 | 2 | 2 | 2 |
| GPT-6 Luna | 3 | 2 | 2 | 3 | 3 | 3 |
| Claude Fable 5.2 | 1 | 1 | 1 | 1 | 1 | 1 |
| Claude Sonnet 5.5 | 2 | 2 | 2 | 2 | 2 | 2 |
| Claude Haiku 5.5 | 3 | 2 | 2 | 3 | 3 | 3 |
| Gemini 4 Carbon | 1 | 1 | 1 | 1 | 1 | 1 |
| Gemini 4 Hydrogen | 1 | 1 | 1 | 1 | 1 | 1 |
| Gemini 3.5 Flash-Lite | 3 | 2 | 2 | 4 | 3 | 3 |
| Mistral Large 4 | 3 | 2 | 2 | 3 | 3 | 2 |
| Mistral Small 4 | 4 | 3 | 3 | 4 | 4 | 4 |
| Ministral 3 (3B) | 4 | 4 | 4 | 4 | 4 | 4 |
| DeepSeek V4 Pro | 3 | 2 | 2 | 3 | 3 | 3 |
| DeepSeek V4.1 Flash | 2 | 2 | 2 | 2 | 2 | 2 |
| GPT OSS 120B on Groq | 4 | 3 | 3 | 4 | 4 | 4 |
| GPT OSS 20B on Groq | 4 | 3 | 4 | 4 | 4 | 4 |

## The scores behind them

All scores are from Artificial Analysis, an independent benchmarking site, read on 2026-12-19. We use one source for all 16 models so that the test setup is the same for each.

| Model | Progress Index | FrontierCode | AutomationBench | Terminal-Bench 4.1 | Long-context (LCR) |
|---|---|---|---|---|---|
| GPT-6.3 Astra | 357 | 0.448 | 0.713 | 0.606 | – |
| GPT-6.1 Terra | 330 | 0.345 | 0.568 | 0.318 | 0.807 |
| GPT-6 Luna | 299 | 0.128 | 0.354 | 0.025 | 0.783 |
| Claude Fable 5.2 | 359 | 0.491 | 0.686 | 0.601 | 0.833 |
| Claude Sonnet 5.5 | 334 | 0.255 | 0.496 | 0.439 | 0.78 |
| Claude Haiku 5.5 | 308 | 0.161 | 0.282 | 0.152 | 0.773 |
| Gemini 4 Carbon | 353 | 0.395 | 0.767 | 0.616 | – |
| Gemini 4 Hydrogen | 344 | 0.363 | 0.786 | 0.561 | – |
| Gemini 3.5 Flash-Lite | 273 | 0.06 | 0.341 | 0.01 | 0.76 |
| Mistral Large 4 | 311 | 0.15 | 0.588 | 0.247 | – |
| Mistral Small 4 | 220 | 0 | 0.006 | 0 | 0.497 |
| Ministral 3 (3B) | 152 | – | – | 0 | 0.17 |
| DeepSeek V4 Pro | 306 | 0.167 | 0.39 | 0.061 | 0.793 |
| DeepSeek V4.1 Flash | 330 | 0.269 | 0.744 | 0.525 | – |
| GPT OSS 120B on Groq | 240 | 0 | 0 | 0 | 0.52 |
| GPT OSS 20B on Groq | 218 | – | – | 0 | 0.347 |

A dash means no score is published. Progress Index is a points scale; the rest are shares from 0 to 1.

**What each test measures**
- **Progress Index v1**: general ability on one scale that covers old and new tests, so it can compare small older models with new ones — https://artificialanalysis.ai/evaluations/artificial-analysis-progress-index
- **FrontierCode-AA 2.0**: coding tasks solved — https://artificialanalysis.ai/evaluations/frontiercode-2-0
- **AutomationBench-AA**: multi-step office work, with partial credit — https://artificialanalysis.ai/evaluations/automationbench-aa
- **Terminal-Bench 4.1**: tasks solved in a terminal — https://artificialanalysis.ai/evaluations/terminalbench-4-1
- **AA-LCR**: questions about very long documents — https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning

**Source for each model.** Most models can think harder for more tokens. We use the score at the provider's default setting, because that is what most teams run, not the best score the model can reach.

| Model | Setting scored | Source |
|---|---|---|
| GPT-6.3 Astra | Medium | https://artificialanalysis.ai/models/gpt-6-3-astra |
| GPT-6.1 Terra | Medium | https://artificialanalysis.ai/models/gpt-6-1-terra |
| GPT-6 Luna | Medium | https://artificialanalysis.ai/models/gpt-6-luna |
| Claude Fable 5.2 | High | https://artificialanalysis.ai/models/claude-fable-5-2 |
| Claude Sonnet 5.5 | High | https://artificialanalysis.ai/models/claude-sonnet-5-5 |
| Claude Haiku 5.5 | Medium | https://artificialanalysis.ai/models/claude-haiku-5-5 |
| Gemini 4 Carbon | Medium | https://artificialanalysis.ai/models/gemini-4-carbon |
| Gemini 4 Hydrogen | High | https://artificialanalysis.ai/models/gemini-4-hydrogen |
| Gemini 3.5 Flash-Lite | default (one setting) | https://artificialanalysis.ai/models/gemini-3-5-flash-lite |
| Mistral Large 4 | High | https://artificialanalysis.ai/models/mistral-large-4 |
| Mistral Small 4 | Reasoning on | https://artificialanalysis.ai/models/mistral-small-4 |
| Ministral 3 (3B) | default (one setting) | https://artificialanalysis.ai/models/ministral-3-3b |
| DeepSeek V4 Pro | High | https://artificialanalysis.ai/models/deepseek-v4-pro |
| DeepSeek V4.1 Flash | High | https://artificialanalysis.ai/models/deepseek-v4-1-flash |
| GPT OSS 120B on Groq | High | https://artificialanalysis.ai/models/gpt-oss-120b |
| GPT OSS 20B on Groq | High | https://artificialanalysis.ai/models/gpt-oss-20b |

Mistral Small 4 and the two GPT OSS models have no default listed there, so we use their reasoning or high setting.

## The cut-offs

| Task | Tier 1 | Tier 2 | Tier 3 |
|---|---|---|---|
| Chat, RAG / Q&A | Progress Index 340+ | 320+ | 260+ |
| Extraction | Progress Index 340+ | 260+ | 200+ |
| Summarisation | Progress Index 340+ | 260+ | LCR 0.45+ |
| Code | FrontierCode 0.36+ | 0.25+ | 0.12+ |
| Agentic | AutomationBench 0.65+ and Terminal-Bench 0.55+ | 0.45+ and 0.20+ | AutomationBench 0.28+ |

On the Progress Index the chat cut-offs fall in real gaps: 344 to 334, 330 to 311, and 273 to 240.

## Where we used judgment

- **Where to cut.** Benchmarks give a score, not a pass mark. We chose the gaps above.
- **Chat and RAG share a rule.** No public test covers all 16 models on questions with the documents supplied, so RAG uses general ability. Check grounding on your own documents before you switch.
- **Extraction is easier.** Short, fixed-format output needs less reasoning, so tiers 2 and 3 start lower. The older IFBench instruction test supports this for the open models: GPT OSS 120B scores 0.69, GPT OSS 20B 0.65 and Mistral Small 4 0.48, but Ministral 3 (3B) only 0.27, which is why it stays in tier 4.
- **"Must stay frontier" never loosens.** Tier 1 uses the same general bar even for easy tasks.
- **DeepSeek V4.1 Flash is tier 2 for agentic work.** Its AutomationBench score (0.744) is frontier level, but its Terminal-Bench score (0.525) falls just short of the frontier group.
- **A provider's flagship can rank below another provider's small model.** DeepSeek V4 Pro scores below the newer V4.1 Flash, and GPT OSS 120B below GPT-6 Luna. "Flagship" describes the provider's range, not the tier.
- **Close calls.** Claude Haiku 5.5 clears the agentic tier 3 bar by 0.002, and Gemini 4 Hydrogen clears the tier 1 bars by 0.003 (code) and 0.011 (Terminal-Bench). Treat those as borderline.

A public benchmark cannot tell you how a model does on your prompts. Test on 50 to 100 of your own requests before moving traffic.
