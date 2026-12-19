import type { z } from "zod";
import { getDb, type Db } from "./db";
import { allowAttempt, type LimitName } from "./limits";

const MAX_BODY_BYTES = 20_000;

export function problem(status: number, code: string, message: string): Response {
  return Response.json({ error: { code, message } }, { status });
}

/** nginx sets X-Real-IP from the connection itself, so visitors cannot fake it. */
function clientIp(request: Request): string {
  return request.headers.get("x-real-ip") ?? "unknown";
}

interface Accepted<Body> {
  db: Db;
  body: Body;
}

/** Shared gate for every public POST: size, shape, then rate limit. */
export async function accept<Schema extends z.ZodType>(
  request: Request,
  schema: Schema,
  limit: LimitName,
): Promise<Accepted<z.infer<Schema>> | Response> {
  const text = await request.text();
  if (Buffer.byteLength(text) > MAX_BODY_BYTES) {
    return problem(413, "too_large", "That is too much text for us to read.");
  }

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return problem(400, "invalid", "We could not read that request.");
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return problem(400, "invalid", parsed.error.issues[0].message);
  }

  try {
    const db = await getDb();
    if (!(await allowAttempt(db, limit, clientIp(request)))) {
      return problem(429, "rate_limited", "Too many tries from your network. Wait an hour and try again.");
    }
    return { db, body: parsed.data };
  } catch (error) {
    console.error("Database unavailable:", error instanceof Error ? error.message : error);
    return problem(503, "storage_down", "We cannot reach our database right now.");
  }
}
