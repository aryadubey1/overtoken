# Overtoken

A free tool that shows teams using LLM APIs what they spend, which cheaper models would still do the job, and how much caching and batching would save. It is for engineers and founders whose API bill keeps growing.

Built for a take-home assignment. Meterline, the company behind the tool in the brief, is fictional.

**Status:** in progress. So far: the workload format with validation, the list-price calculation, sourced prices for 16 models from 6 providers, tests and CI. There is no usable form or report yet.

## Quick start

Needs Node 22 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000.

## Checks

```
npm run lint
npm run typecheck
npm test
```
