import Link from "next/link";
import type { LineReport, Report } from "@/lib/engine";
import { number, percent, usd } from "@/lib/format";
import { QUALITY_LABELS, TASK_LABELS, TIER_LABELS } from "@/lib/labels";
import { findModel } from "@/lib/pricing";
import { topChange } from "@/lib/top-change";
import { wasteCheck } from "@/lib/waste";
import { SavingsChart } from "./savings-chart";

const modelName = (id: string) => findModel(id)?.name ?? id;

/** The bill itself. It has no visitor details, so it is safe on a public page. */
export function ReportView({ report }: { report: Report }) {
  return (
    <div className="sheet px-4 py-8 sm:px-8">
      <div className="lg:px-6">
        <Headline report={report} />
        <div className="mt-10">
          <SavingsChart report={report} />
        </div>
        <WasteCheck report={report} />
        <SafeTest report={report} />
        <section className="mt-12">
          <h2 className="text-2xl font-bold">Line by line</h2>
          {report.lines.map((line, index) => (
            <Line key={index} result={line} position={index + 1} />
          ))}
        </section>
        <Assumptions />
      </div>
    </div>
  );
}

function Headline({ report }: { report: Report }) {
  const { currentMonthly, optimisedMonthly, monthlySaving, annualSaving, verdict } = report;
  const top = verdict === "small" ? null : topChange(report);
  return (
    <header>
      {verdict === "small" ? (
        <>
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl">
            This setup is already lean
          </h1>
          <p className="mt-3 max-w-prose text-lg">
            {monthlySaving >= 1
              ? `We found only ${usd(monthlySaving)} a month. Testing a change would probably cost more than that, so we would leave it alone.`
              : "We found nothing worth changing at today's prices."}
          </p>
        </>
      ) : (
        <h1>
          <span className="block text-xl font-semibold sm:text-2xl">Possible savings a year</span>
          <span className="block text-6xl font-bold tracking-tight text-save sm:text-8xl">
            {usd(annualSaving)}
          </span>
        </h1>
      )}
      <dl className="mt-6 flex flex-wrap gap-x-12 gap-y-4">
        <Figure label="You pay now" value={`${usd(currentMonthly)} a month`} />
        <Figure label="You could pay" value={`${usd(optimisedMonthly)} a month`} />
        <Figure label="Off your bill" value={percent(monthlySaving / currentMonthly)} />
      </dl>
      {top && (
        <p className="mt-6 max-w-prose bg-bar px-4 py-3 text-lg">
          <strong>Start with one change.</strong> {top.action}. That is{" "}
          <strong>{usd(top.monthlySaving)} a month</strong> of the saving.
        </p>
      )}
      <p className="mt-4">
        Every price has an official source and the date we checked it.{" "}
        <Link href="/methodology" className="underline underline-offset-4">
          See the prices
        </Link>
      </p>
    </header>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-soft">{label}</dt>
      <dd className="text-2xl font-bold">{value}</dd>
    </div>
  );
}

/** Only shown when we suggest another model, because that is when answers can change. */
function SafeTest({ report }: { report: Report }) {
  const switches = report.lines.some(
    ({ line, modelId, routeTo }) => modelId !== line.modelId || routeTo !== null,
  );
  if (!switches) return null;
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">Before you switch a model</h2>
      <p className="mt-2 max-w-prose">
        Public scores cannot tell you if a model will get your refund policy wrong. Test that
        yourself:
      </p>
      <ol className="mt-3 max-w-prose list-decimal space-y-1.5 pl-5">
        <li>
          Write down the 20 questions where a wrong answer costs you most, such as returns, prices
          and promises.
        </li>
        <li>Ask the new model each one several times, with your real instructions.</li>
        <li>Keep those questions on your current model if it gets even one wrong.</li>
        <li>Start with a few customers, and keep the old model ready to switch back.</li>
      </ol>
    </section>
  );
}

/** A cheaper model does not fix a bug that sends every request twice, so we ask about it here. */
function WasteCheck({ report }: { report: Report }) {
  const { halfTheCalls, halfTheInput } = wasteCheck(report);
  const questions = [
    {
      question: "Does each job call the model only once?",
      detail:
        "Look for retries without a limit, and for steps that run on every commit instead of once per pull request.",
      result: `Half the calls would cost ${usd(halfTheCalls)} less a month.`,
    },
    {
      question: "Do you send only what the model needs?",
      detail: "Look for whole files where the changed lines would do, and for old chat history.",
      result: `Half the input would cost ${usd(halfTheInput)} less a month.`,
    },
    {
      question: "Can you see which project spends what?",
      detail:
        "With one shared API key you only see one total. A key per project shows where a jump comes from.",
      result: null,
    },
  ];
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">Check for waste first</h2>
      <p className="mt-2 max-w-prose">
        We cannot see waste in the numbers you entered, and a cheaper model will not fix it. The
        amounts below are examples at your current prices. They are not part of your savings.
      </p>
      <ul className="mt-4">
        {questions.map(({ question, detail, result }) => (
          <li key={question} className="px-3 py-3 odd:bg-bar">
            <p className="font-semibold">{question}</p>
            <p className="max-w-prose">{detail}</p>
            {result && <p className="mt-1 font-semibold text-save">{result}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Line({ result, position }: { result: LineReport; position: number }) {
  const { line, changes, options } = result;
  return (
    <article className="mt-6 border-t-2 border-ink pt-4">
      <h3 className="text-lg font-bold">
        {position}. {TASK_LABELS[line.taskType]}
      </h3>
      <p className="text-soft">
        {number(line.requestsPerMonth)} requests a month, {number(line.inputTokens)} tokens in and{" "}
        {number(line.outputTokens)} out. {QUALITY_LABELS[line.quality]}.
      </p>

      <dl className="mt-4 grid gap-4 sm:grid-cols-[1fr_1.4fr_auto] sm:gap-8">
        <div>
          <dt className="text-sm text-soft">Today</dt>
          <dd className="font-semibold">{modelName(line.modelId)}</dd>
          <dd className="font-mono">{usd(result.currentCost)} a month</dd>
        </div>
        <div>
          <dt className="text-sm text-soft">We suggest</dt>
          {(changes.length > 0 ? changes : ["No change"]).map((change) => (
            <dd key={change} className="font-semibold">
              {change}
            </dd>
          ))}
          <dd className="font-mono">{usd(result.optimisedCost)} a month</dd>
        </div>
        <div className="sm:text-right">
          <dt className="text-sm text-soft">Saves a month</dt>
          <dd className="text-2xl font-bold text-save">
            {usd(result.currentCost - result.optimisedCost)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 max-w-prose">{result.reason}</p>

      {options.length > 0 && (
        <div className="mt-5">
          <h4 className="mb-2 font-semibold">Cheapest models that meet this quality level</h4>
          <ul>
            {options.map((option) => (
              <li
                key={option.modelId}
                className="grid gap-x-6 px-3 py-2.5 odd:bg-bar sm:grid-cols-[14rem_7rem_1fr]"
              >
                <div>
                  <span className="font-semibold">{modelName(option.modelId)}</span>
                  {option.recommended && (
                    <span className="ml-2 bg-save px-1.5 text-xs font-semibold text-paper">
                      Our pick
                    </span>
                  )}
                  <span className="block text-sm text-soft">
                    Tier {option.tier}, {TIER_LABELS[option.tier].toLowerCase()}
                  </span>
                </div>
                <span className="font-mono tabular-nums">{usd(option.monthlyCost)}/mo</span>
                <span className="text-sm">{option.tradeOff}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-soft">
            Prices include caching and batch where they help, but not routing.
          </p>
        </div>
      )}
    </article>
  );
}

function Assumptions() {
  return (
    <section className="mt-12 border-t-2 border-ink pt-4">
      <h2 className="text-lg font-bold">How to read this</h2>
      <ul className="mt-2 max-w-prose list-disc space-y-1.5 pl-5">
        <li>
          We pick the model first, then routing, then caching, then batch. Each step only counts
          what is left after the one before, so no saving is counted twice.
        </li>
        <li>
          We keep your token counts the same on every model. Some models think longer or split text
          differently, so your real bill can differ.
        </li>
        <li>Tiers come from public tests, not your prompts. Try 50 to 100 real requests first.</li>
      </ul>
      <p className="mt-3">
        <Link href="/methodology" className="underline underline-offset-4">
          See every price, score and assumption
        </Link>
      </p>
    </section>
  );
}
