"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { postJson } from "@/lib/api";
import {
  checkDraft,
  draftFromIntake,
  emptyDraft,
  exampleDrafts,
  type Draft,
  type DraftErrors,
} from "@/lib/draft";
import { analyseWorkload, type Report } from "@/lib/engine";
import type { IntakeLine } from "@/lib/intake";
import { draftStore, ownReportsStore } from "@/lib/saved-state";
import type { WorkloadLine } from "@/lib/workload";
import { IntakeBox } from "./intake-box";
import { LineEditor } from "./line-editor";
import { ReportView } from "./report-view";

const MAX_LINES = 20;

export function Calculator({ intakeEnabled }: { intakeEnabled: boolean }) {
  const router = useRouter();
  const drafts = draftStore.useValue();
  const [errors, setErrors] = useState<Record<string, DraftErrors>>({});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  /** Set only when saving failed, so the visitor still gets their numbers. */
  const [unsaved, setUnsaved] = useState<{ report: Report; problem: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function update(next: Draft[]) {
    draftStore.write(next);
    setUnsaved(null);
  }

  function changeLine(id: string, change: Partial<Draft>) {
    update(drafts.map((draft) => (draft.id === id ? { ...draft, ...change } : draft)));
    setErrors((previous) => {
      const remaining = { ...previous[id] };
      for (const name of Object.keys(change)) delete remaining[name as keyof DraftErrors];
      return { ...previous, [id]: remaining };
    });
  }

  function replaceAll(next: Draft[], message: string) {
    update(next);
    setErrors({});
    setStatus(message);
    formRef.current?.scrollIntoView({ block: "start" });
  }

  function applyIntake(lines: IntakeLine[]) {
    replaceAll(
      lines.map((line) => draftFromIntake(line, crypto.randomUUID())),
      "We filled in the form. Check each value, above all the ones marked “Our guess”.",
    );
  }

  async function submit() {
    const checked = drafts.map((draft) => ({ id: draft.id, ...checkDraft(draft) }));
    const workload = checked.flatMap(({ line }): WorkloadLine[] => (line ? [line] : []));
    if (workload.length < drafts.length) {
      setErrors(Object.fromEntries(checked.map(({ id, errors: found }) => [id, found ?? {}])));
      setStatus("Some values need fixing. They are marked in the form.");
      // Wait for the marks to appear, then take the visitor to the first one.
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }

    setBusy(true);
    setStatus("");
    const result = await postJson<{ id: string }>("/api/reports", workload);
    setBusy(false);
    if (result.ok) {
      ownReportsStore.write([...ownReportsStore.read(), result.data.id].slice(-50));
      router.push(`/r/${result.data.id}`);
    } else {
      setUnsaved({ report: analyseWorkload(workload), problem: result.message });
    }
  }

  return (
    <>
      <IntakeBox enabled={intakeEnabled} onLines={applyIntake} />

      <form
        ref={formRef}
        noValidate
        className="mt-8 scroll-mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">Your workloads</h2>
          <button
            type="button"
            className="min-h-11 cursor-pointer underline underline-offset-4"
            onClick={() => replaceAll(exampleDrafts(), "Example loaded. Change anything you like.")}
          >
            Load an example
          </button>
        </div>
        <p className="mb-4 max-w-prose">
          Rough or made-up numbers are fine. You do not need an account, an API key or your
          company&apos;s name.
        </p>
        <p role="status" className="mb-4 bg-bar px-3 py-2 font-semibold empty:hidden">
          {status}
        </p>

        <div className="space-y-8">
          {drafts.map((draft, index) => (
            <LineEditor
              key={draft.id}
              draft={draft}
              position={index + 1}
              errors={errors[draft.id] ?? {}}
              onChange={(change) => changeLine(draft.id, change)}
              onRemove={
                drafts.length > 1
                  ? () => update(drafts.filter((other) => other.id !== draft.id))
                  : null
              }
            />
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t-2 border-ink pt-6">
          <button type="submit" className="button button-main px-8 text-lg" disabled={busy}>
            {busy ? "Working it out…" : "Show my savings"}
          </button>
          {drafts.length < MAX_LINES && (
            <button
              type="button"
              className="button"
              onClick={() => update([...drafts, emptyDraft(crypto.randomUUID())])}
            >
              Add another workload
            </button>
          )}
        </div>
      </form>

      {unsaved && (
        <section aria-label="Your report" className="mt-10">
          <p role="alert" className="mb-4 bg-alert-wash px-4 py-3 font-semibold text-alert">
            {unsaved.problem} Your numbers are below, but this report has no link to share.
          </p>
          <ReportView report={unsaved.report} />
        </section>
      )}
    </>
  );
}
