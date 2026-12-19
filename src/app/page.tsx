import { connection } from "next/server";
import { Suspense } from "react";
import { Calculator } from "@/components/calculator";
import { intakeEnabled } from "@/server/intake";

/** Same text as LANDING_COPY.md. */
const FAQ = [
  {
    question: "How accurate is this?",
    answer:
      "The prices are published list prices with the date we checked them. The estimate is only as good as the numbers you enter. The biggest unknown is token counts: another model may think longer or split text differently. Treat the result as a reason to run a test, not as a quote.",
  },
  {
    question: "Is my data stored?",
    answer:
      "We store the form values and the report, because the report has its own link. We do not store the text you type in the description box; an AI provider reads it once to fill in the form. If you leave your email, we keep it apart from the report and never show it on the public page.",
  },
  {
    question: "Who can see my report?",
    answer:
      "Anyone who has the link. It shows models, volumes and savings, but no name, email or company. We ask search engines not to list it.",
  },
  {
    question: "Will a cheaper model make my product worse?",
    answer:
      "It can. We only suggest models whose public test scores fit the quality level you picked, and we show those scores. Try 50 to 100 of your own requests before you move any traffic.",
  },
  {
    question: "What does Meterline get out of it?",
    answer:
      "If your bill is large, we offer you a call about a committed-use discount. That discount is never part of your savings total. If your setup is already lean, we say so.",
  },
];

export default function Home() {
  return (
    <>
      <section className="pt-6 pb-8 sm:pt-10">
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-6xl">
          Your LLM bill is probably too high. Check it.
        </h1>
        <p className="mt-4 max-w-2xl text-lg sm:text-xl">
          Tell us what you run. We compare 16 current models, caching and batch prices, and show
          what you could save. Every price has a source.
        </p>
      </section>

      <div className="sheet px-4 py-8 sm:px-8">
        <div className="lg:px-6">
          <Suspense fallback={<p className="min-h-[60rem]">Loading the form…</p>}>
            <CalculatorWithSettings />
          </Suspense>
        </div>
      </div>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">Questions people ask</h2>
        <dl className="mt-4 max-w-3xl">
          {FAQ.map(({ question, answer }) => (
            <div key={question} className="border-t border-rule py-4">
              <dt className="text-lg font-semibold">{question}</dt>
              <dd className="mt-1">{answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}

/** Read per request, so the intake can be switched off without a new build. */
async function CalculatorWithSettings() {
  await connection();
  return <Calculator intakeEnabled={intakeEnabled()} />;
}
