"use client";

import { useState } from "react";
import { postJson } from "@/lib/api";
import { leadSchema, SPEND_BANDS, type LeadKind } from "@/lib/lead";

const COPY: Record<LeadKind, { button: string; done: string }> = {
  report: { button: "Email me this report", done: "Saved." },
  call: { button: "Ask for a call", done: "Thanks, we have your request for a call." },
  "price-alert": {
    button: "Tell me when prices drop",
    done: "You are on the list for price changes that affect this setup.",
  },
};

export function LeadForm({ reportId, kind }: { reportId: string; kind: LeadKind }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState("");
  const id = (name: string) => `${kind}-${name}`;

  async function submit(form: HTMLFormElement) {
    const filled = [...new FormData(form)].filter(([, value]) => value !== "");
    const parsed = leadSchema.safeParse({ ...Object.fromEntries(filled), reportId, kind });
    if (!parsed.success) {
      setProblem("Enter a valid email address.");
      return;
    }
    setBusy(true);
    setProblem("");
    const result = await postJson<{ emailed: boolean }>("/api/leads", parsed.data);
    setBusy(false);
    if (!result.ok) {
      setProblem(result.message);
      return;
    }
    const email = result.data.emailed
      ? "We have sent the link to your inbox."
      : "We could not send an email, so please copy this page's link to keep it.";
    setDone(`${COPY[kind].done} ${email}`);
  }

  if (done) {
    return (
      <p role="status" className="bg-bar px-4 py-3 font-semibold text-ink">
        {done}
      </p>
    );
  }

  const textField = (name: "company" | "role", label: string, autoComplete: string) => (
    <div>
      <label htmlFor={id(name)} className="mb-1 block text-sm font-semibold">
        {label} (optional)
      </label>
      <input
        id={id(name)}
        name={name}
        autoComplete={autoComplete}
        maxLength={120}
        className="field"
      />
    </div>
  );

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit(event.currentTarget);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={id("email")} className="mb-1 block text-sm font-semibold">
            Work email
          </label>
          <input
            id={id("email")}
            name="email"
            type="email"
            autoComplete="email"
            className="field"
            aria-invalid={problem !== ""}
            aria-describedby={id("problem")}
          />
        </div>
        {textField("company", "Company", "organization")}
        {textField("role", "Role", "organization-title")}
        <div>
          <label htmlFor={id("spend")} className="mb-1 block text-sm font-semibold">
            Monthly LLM spend (optional)
          </label>
          <select id={id("spend")} name="spendBand" className="field" defaultValue="">
            <option value="">Prefer not to say</option>
            {SPEND_BANDS.map((band) => (
              <option key={band}>{band}</option>
            ))}
          </select>
        </div>
      </div>
      <p
        id={id("problem")}
        role="alert"
        className="mt-3 w-fit bg-alert-wash px-2 py-1 font-semibold text-alert empty:hidden"
      >
        {problem}
      </p>
      <button type="submit" className="button button-main mt-4" disabled={busy}>
        {busy ? "Sending…" : COPY[kind].button}
      </button>
    </form>
  );
}
