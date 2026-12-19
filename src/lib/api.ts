import { z } from "zod";

const problemSchema = z.object({ error: z.object({ code: z.string(), message: z.string() }) });

export type ApiResult<Data> =
  | { ok: true; data: Data }
  | { ok: false; code: string; message: string };

/** Posts JSON and always resolves, so callers never need their own try/catch. */
export async function postJson<Data>(
  url: string,
  body: unknown,
  timeoutMs = 15_000,
): Promise<ApiResult<Data>> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const json: unknown = await response.json();
    if (response.ok) return { ok: true, data: json as Data };
    const problem = problemSchema.safeParse(json);
    if (problem.success) return { ok: false, ...problem.data.error };
  } catch {
    // No network, a timeout, or an answer that is not JSON.
  }
  return { ok: false, code: "unreachable", message: "We could not reach our server." };
}
