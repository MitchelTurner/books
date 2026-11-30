import { sql } from "../../../../lib/db";
import { isResponse, readJson } from "../../../../lib/http";
import { parsePrintBody, quotePrint } from "../../../../lib/print";
import { countWords } from "../../../../lib/text";
import { json, viewer } from "../../../../lib/viewer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type JobRow = {
  id: string;
  spec: unknown;
  quote: unknown;
  status: string;
  created_at: string | Date;
};

export async function GET(request: Request) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  try {
    const rows = await sql<JobRow>(
      "select id, spec, quote, status, created_at from print_jobs where owner = $1 and stage = $2 order by created_at desc limit 50",
      [identity.sub, identity.stage],
    );
    return json({ jobs: rows.map(present) });
  } catch (error) {
    console.error("print.list", error instanceof Error ? error.message : "failed");
    return json({ error: "The press could not open its tickets." }, 500);
  }
}

export async function POST(request: Request) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  const body = await readJson(request, 1_600_000);
  if (isResponse(body)) return body;
  const record = body && typeof body === "object" ? { ...(body as Record<string, unknown>) } : null;
  if (!record) return json({ error: "Send a print job." }, 400);
  let wordsFromText: number | undefined;
  if (typeof record.text === "string") {
    if (record.text.length > 1_500_000) return json({ error: "That manuscript is too large to price." }, 413);
    wordsFromText = countWords(record.text);
    delete record.text;
  }
  const parsed = parsePrintBody(record, wordsFromText);
  if (!parsed.ok) return json({ error: parsed.error }, 400);
  const quote = quotePrint(parsed.value);
  if (quote.pages > 800) return json({ error: "That book is longer than this press can bind. Split it or shorten it." }, 400);
  const id = `fp_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  const bookId = typeof record.bookId === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(record.bookId) ? record.bookId : null;
  const spec = { ...parsed.value, bookId };
  try {
    const existing = await sql<{ id: string }>(
      "select id from print_jobs where owner = $1 and stage = $2 limit 101",
      [identity.sub, identity.stage],
    );
    if (existing.length >= 100) {
      return json({ error: "This desk is holding 100 tickets. Order or discard one before pricing another." }, 429);
    }
    await sql(
      `insert into print_jobs (id, owner, stage, spec, quote, status)
       values ($1, $2, $3, $4::jsonb, $5::jsonb, 'quoted')`,
      [id, identity.sub, identity.stage, JSON.stringify(spec), JSON.stringify(quote)],
    );
    return json({ job: { id, status: "quoted", spec, quote, createdAt: new Date().toISOString() } }, 201);
  } catch (error) {
    console.error("print.create", error instanceof Error ? error.message : "failed");
    return json({ error: "The press could not write that ticket." }, 500);
  }
}

function present(row: JobRow) {
  return {
    id: row.id,
    status: row.status,
    spec: unwrap(row.spec),
    quote: unwrap(row.quote),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

function unwrap(value: unknown): unknown {
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return value;
    }
  }
  return value;
}
