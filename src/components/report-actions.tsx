"use client";

import Link from "next/link";
import { useState } from "react";
import type { Verdict } from "@/lib/engine";
import { ownReportsStore } from "@/lib/saved-state";
import { LeadForm } from "./lead-form";

const useIsOwner = (reportId: string) => ownReportsStore.useValue().includes(reportId);

interface ReportBannerProps {
  reportId: string;
  url: string;
  shareText: string;
}

/** Top of the page: the owner gets sharing tools, everyone else a way to make their own. */
export function ReportBanner({ reportId, url, shareText }: ReportBannerProps) {
  const isOwner = useIsOwner(reportId);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");

  if (!isOwner) {
    return (
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 bg-ink px-5 py-4 text-paper">
        <p className="text-lg font-semibold">This is someone else&apos;s bill. What about yours?</p>
        <Link href="/" className="button">
          Check my bill
        </Link>
      </div>
    );
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  }
  const post = new URLSearchParams({ text: shareText, url });
  const linkedIn = new URLSearchParams({ url });
  return (
    <div className="mb-6">
      <div className="flex flex-wrap gap-3">
        <button type="button" className="button" onClick={() => void copy()}>
          Copy link
        </button>
        <a
          className="button"
          href={`https://x.com/intent/post?${post}`}
          target="_blank"
          rel="noreferrer"
        >
          Post on X
        </a>
        <a
          className="button"
          href={`https://www.linkedin.com/sharing/share-offsite/?${linkedIn}`}
          target="_blank"
          rel="noreferrer"
        >
          Share on LinkedIn
        </a>
      </div>
      <p role="status" className="mt-3 font-semibold empty:hidden">
        {copied === "yes" && "Link copied."}
        {copied === "no" && `Copy this link: ${url}`}
      </p>
      <p className="mt-2 text-sm">
        Anyone with the link sees your models, volumes and savings. Your email and company are never
        shown.
      </p>
    </div>
  );
}

interface ReportFollowUpProps {
  reportId: string;
  verdict: Verdict;
  committedSaving: string;
}

/** Below the report: what we offer depends on how much there is to save. */
export function ReportFollowUp({ reportId, verdict, committedSaving }: ReportFollowUpProps) {
  const isOwner = useIsOwner(reportId);

  return (
    <div className="mt-8 space-y-8">
      {verdict === "large" && (
        <section className="bg-ink px-5 py-8 text-paper sm:px-10">
          <h2 className="text-3xl font-bold text-balance">
            Meterline could take off another {committedSaving} a month
          </h2>
          <p className="mt-3 mb-6 max-w-prose text-lg">
            That is Meterline&apos;s flat 20% discount for committed use, taken off what is left
            after the changes above. Its gateway also does the routing for you. We keep this figure
            out of your total because it needs a contract.
          </p>
          <LeadForm reportId={reportId} kind="call" />
        </section>
      )}
      {verdict === "small" && (
        <section className="sheet px-4 py-8 sm:px-8 lg:px-14">
          <h2 className="text-2xl font-bold">Want to know when that changes?</h2>
          <p className="mt-2 mb-5 max-w-prose">
            Prices move often. Leave your email to hear when a drop affects this setup.
          </p>
          <LeadForm reportId={reportId} kind="price-alert" />
        </section>
      )}
      {isOwner && verdict !== "small" && (
        <section className="sheet px-4 py-8 sm:px-8 lg:px-14">
          <h2 className="text-2xl font-bold">Keep this report</h2>
          <p className="mt-2 mb-5 max-w-prose">We will email you the link. No account needed.</p>
          <LeadForm reportId={reportId} kind="report" />
        </section>
      )}
      {!isOwner && (
        <Link href="/" className="button button-main text-lg">
          Check my own LLM bill
        </Link>
      )}
    </div>
  );
}
