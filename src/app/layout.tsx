import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: "400",
});

const description =
  "See what your LLM API workload costs, which cheaper models would still do the job, and how much caching and batching would save.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: "Overtoken: check your LLM bill", template: "%s | Overtoken" },
  description,
  openGraph: { siteName: "Overtoken", type: "website", description },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 px-4 py-4">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-xl font-bold tracking-tight"
          >
            Overtoken
          </Link>
          <nav>
            <Link
              href="/methodology"
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              How we work it out
            </Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16">{children}</main>
        <footer className="border-t border-rule">
          <p className="mx-auto max-w-5xl px-4 py-6 text-sm text-soft">
            Overtoken is a demo built for a take-home assignment. Meterline, the company it
            mentions, is fictional. Prices are real and were checked on 18 and 19 December 2026.
          </p>
        </footer>
      </body>
    </html>
  );
}
