import { usd } from "@/lib/format";
import { siteUrl } from "./site";

const TIMEOUT_MS = 8_000;

/**
 * Sends the report link through Resend. Returns false when email is not set up
 * or Resend refuses, so the caller can tell the visitor to copy the link.
 * The message holds nothing the visitor typed, so it cannot carry spam.
 */
export async function sendReportEmail(
  to: string,
  reportId: string,
  annualSaving: number,
): Promise<boolean> {
  const { RESEND_API_KEY: key, EMAIL_FROM: from } = process.env;
  if (!key || !from) return false;

  const link = `${siteUrl()}/r/${reportId}`;
  const finding =
    annualSaving >= 1
      ? `Your report found ${usd(annualSaving)} a year in possible savings.`
      : "Your report found no change worth making right now.";
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        subject: "Your Overtoken report",
        text: `${finding}\n\nOpen it here: ${link}\n\nAnyone with the link can see the numbers, but not your email or company.\n\nIf you did not ask for this, ignore this email.`,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) console.error("Resend refused the email, status", response.status);
    return response.ok;
  } catch (error) {
    console.error("Could not reach Resend:", error instanceof Error ? error.name : "unknown");
    return false;
  }
}
