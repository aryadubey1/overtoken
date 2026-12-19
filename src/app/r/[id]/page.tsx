import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ReportBanner, ReportFollowUp } from "@/components/report-actions";
import { ReportView } from "@/components/report-view";
import { usd } from "@/lib/format";
import { headlineFor } from "@/lib/share-text";
import { loadReport } from "@/server/reports";
import { siteUrl } from "@/server/site";

export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const { id } = await params;
  const saved = await loadReport(id);
  if (!saved) return { title: "Report not found", robots: { index: false } };

  const title = headlineFor(saved.report);
  const description = "See where the saving comes from, then check your own LLM bill for free.";
  return {
    title,
    description,
    // Shared on purpose, but not something people should find through search.
    robots: { index: false },
    openGraph: { title, description, url: `/r/${id}`, type: "article", siteName: "Overtoken" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function ReportPage({ params }: PageProps<"/r/[id]">) {
  return (
    <Suspense fallback={<p className="sheet px-4 py-24 text-center text-lg">Printing the bill…</p>}>
      <SavedReport params={params} />
    </Suspense>
  );
}

async function SavedReport({ params }: Pick<PageProps<"/r/[id]">, "params">) {
  const { id } = await params;
  const saved = await loadReport(id);
  if (!saved) notFound();

  const { report } = saved;
  return (
    <>
      <ReportBanner
        reportId={id}
        url={`${siteUrl()}/r/${id}`}
        shareText={`${headlineFor(report)}. What about yours?`}
      />
      <ReportView report={report} />
      <ReportFollowUp
        reportId={id}
        verdict={report.verdict}
        committedSaving={usd(report.committedSaving)}
      />
    </>
  );
}
