import type { Metadata } from "next";
import type { ReactNode } from "react";
import { COMMITTED_DISCOUNT, EASY_REQUEST_SHARE } from "@/lib/engine";
import { percent } from "@/lib/format";
import { TASK_LABELS } from "@/lib/labels";
import { MODELS } from "@/lib/pricing";
import { BENCHMARKS, tierFor } from "@/lib/tiers";
import { TASK_TYPES } from "@/lib/workload";

export const metadata: Metadata = {
  title: "How we work it out",
  description: "Every price, test score and assumption behind an Overtoken report.",
};

const REPO = "https://github.com/aryadubey1/overtoken/blob/main";

const money = (price: number) => `$${Number(price.toFixed(3))}`;

export default function Methodology() {
  return (
    <div className="sheet px-4 py-8 sm:px-8">
      <div className="space-y-12 lg:px-6">
        <header>
          <h1 className="text-4xl font-bold tracking-tight">How we work it out</h1>
          <p className="mt-3 max-w-prose text-lg">
            Ordinary code does all the maths, so the same inputs always give the same answer. AI is
            used once: to turn your description into form values that you then check.
          </p>
        </header>

        <section>
          <h2 className="text-2xl font-bold">The order of savings</h2>
          <ol className="mt-3 max-w-prose list-decimal space-y-3 pl-5">
            <li>
              <strong>Model.</strong> The cheapest model whose test scores fit your quality level.
              This comes first because it changes the price every later step works on. We skip a
              switch that saves less than 10%.
            </li>
            <li>
              <strong>Routing.</strong> If “good enough is fine”, we send{" "}
              {percent(EASY_REQUEST_SHARE)} of requests to a smaller model. Not for agents, where
              one weak step can spoil the whole run. The{" "}
              <ExternalLink href="https://arxiv.org/abs/2406.18665">RouteLLM study</ExternalLink>{" "}
              cut costs by more than half in some tests without losing quality. We assume much less,
              because your traffic has not been measured.
            </li>
            <li>
              <strong>Caching.</strong> Each provider&apos;s own cache prices on the models picked
              above. Slow traffic lets the cache expire, so we estimate the hit rate from your
              volume and never go above 95%.
            </li>
            <li>
              <strong>Batch.</strong> Half price on requests that can wait. A request gets the cache
              price or the batch price, whichever is lower, but never both.
            </li>
          </ol>
          <p className="mt-4 max-w-prose">
            Meterline&apos;s flat {percent(COMMITTED_DISCOUNT)} discount is worked out on what is
            left, shown on its own, and never added to your savings.
          </p>
        </section>

        <TableSection
          title="Prices, USD per 1 million tokens"
          head={["Model", "Input", "Output", "Cache read", "Cache write", "Batch"]}
          rows={MODELS.map(({ name, rates, batchDiscount }) => [
            name,
            money(rates.input),
            money(rates.output),
            rates.cachedInput === null ? "none" : money(rates.cachedInput),
            rates.cacheWrite === null ? "no fee" : money(rates.cacheWrite),
            batchDiscount === null ? "none" : `${percent(batchDiscount)} off`,
          ])}
        >
          DeepSeek prices blend its peak and off-peak rates for even traffic.{" "}
          <ExternalLink href={`${REPO}/PRICING_SOURCES.md`}>
            Official page and date for each price
          </ExternalLink>
          .
        </TableSection>

        <TableSection
          title="Quality tiers by task"
          head={["Model", ...TASK_TYPES.map((task) => TASK_LABELS[task])]}
          rows={MODELS.map(({ id, name }) => [
            name,
            ...TASK_TYPES.map((task) => String(tierFor(id, task))),
          ])}
        >
          1 is frontier, 2 is strong, 3 is workable, 4 is never suggested. “Must stay frontier”
          allows tier 1 only, “good enough is fine” up to 2, and “cheapest that works” up to 3.
        </TableSection>

        <TableSection
          title="Test scores behind the tiers"
          head={[
            "Model",
            "Progress Index",
            "FrontierCode",
            "AutomationBench",
            "Terminal-Bench",
            "Long context",
          ]}
          rows={MODELS.map(({ id, name }) => {
            const { general, code, automation, terminal, longContext } = BENCHMARKS[id];
            const shares = [code, automation, terminal, longContext];
            return [
              name,
              String(general),
              ...shares.map((score) => (score === null ? "no score" : percent(score))),
            ];
          })}
        >
          Scores are from{" "}
          <ExternalLink href="https://artificialanalysis.ai/models">
            Artificial Analysis
          </ExternalLink>
          , read on 19 December 2026 at each model&apos;s default setting.{" "}
          <ExternalLink href={`${REPO}/MODEL_TIERS.md`}>
            Cut-offs and where we used judgment
          </ExternalLink>
          .
        </TableSection>
      </div>
    </div>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="underline underline-offset-4" href={href}>
      {children}
    </a>
  );
}

interface TableSectionProps {
  title: string;
  head: string[];
  rows: string[][];
  children: ReactNode;
}

function TableSection({ title, head, rows, children }: TableSectionProps) {
  return (
    <section>
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-2 mb-4 max-w-prose">{children}</p>
      {/* Focusable so keyboard users can scroll it sideways on a phone. */}
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={title}>
        <table className="w-full min-w-[44rem] border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-ink">
              {head.map((cell, index) => (
                <th
                  key={cell}
                  scope="col"
                  className={`px-3 py-2 align-bottom ${index === 0 ? "text-left" : "text-right"}`}
                >
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, ...cells]) => (
              <tr key={name} className="odd:bg-bar">
                <th scope="row" className="px-3 py-2 text-left font-semibold whitespace-nowrap">
                  {name}
                </th>
                {cells.map((cell, index) => (
                  <td key={index} className="px-3 py-2 text-right font-mono tabular-nums">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
