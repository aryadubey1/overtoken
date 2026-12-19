"use client";

import { useState } from "react";
import { postJson } from "@/lib/api";
import { descriptionSchema, MAX_DESCRIPTION_LENGTH, type IntakeLine } from "@/lib/intake";

const PLACEHOLDER =
  "We run a support bot on Claude Fable 5.2, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

interface IntakeBoxProps {
  enabled: boolean;
  onLines: (lines: IntakeLine[]) => void;
}

export function IntakeBox({ enabled, onLines }: IntakeBoxProps) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  if (!enabled) {
    return (
      <p className="bg-bar px-4 py-3">
        Reading plain English is switched off right now. Fill in the form below, or load the
        example to see how it works.
      </p>
    );
  }

  async function read() {
    const parsed = descriptionSchema.safeParse({ description: text });
    if (!parsed.success) {
      setProblem(`${parsed.error.issues[0].message}.`);
      return;
    }
    setBusy(true);
    setProblem("");
    const result = await postJson<{ lines: IntakeLine[] }>("/api/intake", parsed.data, 30_000);
    setBusy(false);
    if (result.ok) onLines(result.data.lines);
    else setProblem(`${result.message} Please fill in the form below instead.`);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void read();
      }}
    >
      <label htmlFor="description" className="mb-1 block font-semibold">
        Describe what you run, in your own words
      </label>
      <textarea
        id="description"
        className="field min-h-28"
        maxLength={MAX_DESCRIPTION_LENGTH}
        placeholder={PLACEHOLDER}
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-invalid={problem !== ""}
        aria-describedby="description-hint description-problem"
      />
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" className="button" disabled={busy}>
          {busy ? "Reading…" : "Fill in the form for me"}
        </button>
        <p id="description-hint" className="text-sm text-soft">
          AI reads this text and fills the form. It never does the maths. We do not store the text.
        </p>
      </div>
      <p
        id="description-problem"
        role="alert"
        className="mt-2 font-semibold text-alert empty:hidden"
      >
        {problem}
      </p>
    </form>
  );
}
