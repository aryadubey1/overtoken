"use client";

import { useState, type ReactNode } from "react";
import { draftFromBill, type Draft, type DraftErrors } from "@/lib/draft";
import type { IntakeField } from "@/lib/intake";
import { QUALITY_LABELS, SIZE_LABELS, TASK_LABELS } from "@/lib/labels";
import { CACHE_POLICIES, findModel, MODELS, type Provider } from "@/lib/pricing";
import { QUALITY_LEVELS, TASK_TYPES } from "@/lib/workload";

const PROVIDERS = Object.keys(CACHE_POLICIES) as Provider[];

type NumberField = Exclude<IntakeField, "modelId" | "taskType" | "quality">;

interface LineEditorProps {
  draft: Draft;
  position: number;
  errors: DraftErrors;
  onChange: (change: Partial<Draft>) => void;
  onRemove: (() => void) | null;
}

export function LineEditor({ draft, position, errors, onChange, onRemove }: LineEditorProps) {
  const provider = findModel(draft.modelId)?.provider;
  const automatic = provider !== undefined && CACHE_POLICIES[provider].automatic;

  const change = (name: IntakeField, value: string) =>
    onChange({ [name]: value, inferred: draft.inferred.filter((other) => other !== name) });
  const field = (name: IntakeField) => ({
    id: `${draft.id}-${name}`,
    error: errors[name],
    inferred: draft.inferred.includes(name),
  });

  const select = (name: "taskType" | "quality", options: Record<string, string>) => (
    <select
      id={`${draft.id}-${name}`}
      className="field"
      value={draft[name]}
      onChange={(event) => change(name, event.target.value)}
    >
      {(name === "taskType" ? TASK_TYPES : QUALITY_LEVELS).map((value) => (
        <option key={value} value={value}>
          {options[value]}
        </option>
      ))}
    </select>
  );

  const numberField = (name: NumberField, label: string, hint: string) => {
    const id = `${draft.id}-${name}`;
    return (
      <Field {...field(name)} label={label} hint={hint}>
        <input
          id={id}
          className="field font-mono"
          inputMode="decimal"
          autoComplete="off"
          value={draft[name]}
          onChange={(event) => change(name, event.target.value)}
          aria-invalid={errors[name] !== undefined}
          aria-describedby={errors[name] ? `${id}-error ${id}-hint` : `${id}-hint`}
        />
      </Field>
    );
  };

  return (
    <fieldset className="border-t-2 border-ink pt-4">
      <legend className="sr-only">Workload {position}</legend>
      <div className="mb-4 flex min-h-11 items-center justify-between gap-4">
        <h3 className="text-lg font-bold">Workload {position}</h3>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="min-h-11 cursor-pointer px-2 underline underline-offset-4"
          >
            Remove<span className="sr-only"> workload {position}</span>
          </button>
        )}
      </div>

      {draft.note && (
        <p className="mb-4 bg-bar px-3 py-2 text-sm">
          <strong>What we assumed:</strong> {draft.note}
        </p>
      )}

      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        <Field {...field("modelId")} label="Model you use today">
          <select
            id={`${draft.id}-modelId`}
            className="field"
            value={draft.modelId}
            onChange={(event) => change("modelId", event.target.value)}
          >
            {PROVIDERS.map((name) => (
              <optgroup key={name} label={name}>
                {MODELS.filter((model) => model.provider === name).map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name} ({SIZE_LABELS[model.size]})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <Field {...field("taskType")} label="What it does">
          {select("taskType", TASK_LABELS)}
        </Field>
        <Field {...field("quality")} label="Quality you need">
          {select("quality", QUALITY_LABELS)}
        </Field>

        <BillEstimate draft={draft} onChange={onChange} />

        {numberField("requestsPerMonth", "Requests per month", "Small is fine: 150 or 40,000")}
        {numberField(
          "inputTokens",
          "Input tokens per request",
          "1,000 tokens is about 750 words",
        )}
        {numberField(
          "outputTokens",
          "Output tokens per request",
          "Include thinking tokens if you pay for them",
        )}
        {numberField(
          "repeatedPrefixShare",
          "Input that repeats, %",
          "System prompt and shared context",
        )}
        {numberField(
          "batchableShare",
          "Requests that can wait, %",
          "Fine to finish within 24 hours",
        )}

        <fieldset className="text-sm">
          <legend className="font-semibold">Already in place</legend>
          {automatic ? (
            <p className="py-2 text-soft">{provider} caches repeated input by itself.</p>
          ) : (
            <Check
              label="Prompt caching"
              checked={draft.alreadyCaching}
              onChange={(alreadyCaching) => onChange({ alreadyCaching })}
            />
          )}
          <Check
            label="Batch API"
            checked={draft.alreadyBatching}
            onChange={(alreadyBatching) => onChange({ alreadyBatching })}
          />
        </fieldset>
      </div>
    </fieldset>
  );
}

/** Most people know what they pay, not how many tokens they send. */
function BillEstimate({ draft, onChange }: Pick<LineEditorProps, "draft" | "onChange">) {
  const [bill, setBill] = useState("");
  const [failed, setFailed] = useState(false);
  const id = `${draft.id}-bill`;

  function estimate() {
    const filled = draftFromBill(draft, bill);
    setFailed(filled === null);
    if (filled) onChange(filled);
  }

  return (
    <div className="bg-bar px-3 py-3 sm:col-span-2 lg:col-span-3">
      <label htmlFor={id} className="font-semibold">
        Only know your bill? Enter what this costs a month, in US dollars
      </label>
      <div className="mt-2 flex flex-wrap gap-3">
        <input
          id={id}
          className="field max-w-40 font-mono"
          inputMode="decimal"
          autoComplete="off"
          placeholder="340"
          value={bill}
          onChange={(event) => setBill(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            estimate();
          }}
          aria-invalid={failed}
          aria-describedby={failed ? `${id}-error` : `${id}-hint`}
        />
        <button type="button" className="button" onClick={estimate}>
          Guess the rest for me
        </button>
      </div>
      {failed ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm font-semibold text-alert">
          Enter an amount above zero, for example 340.
        </p>
      ) : (
        <p id={`${id}-hint`} className="mt-1 text-sm">
          Pick the model and task first. We fill in the fields below, and you can change them.
        </p>
      )}
    </div>
  );
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  inferred: boolean;
  children: ReactNode;
}

function Field({ id, label, hint, error, inferred, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold">{label}</span>
        {inferred && (
          <span className="bg-ink px-1.5 text-xs font-semibold text-paper">Our guess</span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-alert">
          {error}
        </p>
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-soft">
          {hint}
        </p>
      )}
    </div>
  );
}

interface CheckProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function Check({ label, checked, onChange }: CheckProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-base">
      <input
        type="checkbox"
        className="size-5 accent-save"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}
