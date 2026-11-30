import { sql } from "../../../../../lib/db";
import { isResponse, readJson } from "../../../../../lib/http";
import { json, viewer } from "../../../../../lib/viewer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };
type JobRow = {
  id: string;
  spec: unknown;
  quote: unknown;
  status: string;
  created_at: string | Date;
};

export async function GET(request: Request, context: Context) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  const job = await load(id, identity.sub, identity.stage);
  if (!job) return json({ error: "No ticket with that id on your desk." }, 404);
  return json({ job });
}

export async function POST(request: Request, context: Context) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  const body = await readJson(request, 20_000);
  if (isResponse(body)) return body;
  const status = body && typeof body === "object" ? (body as { status?: unknown }).status : null;
  if (status !== "ordered") return json({ error: "Send { \"status\": \"ordered\" } to place the ticket." }, 400);
  try {
    const rows = await sql<JobRow>(
      `update print_jobs
       set status = 'ordered'
       where id = $1 and owner = $2 and stage = $3 and status = 'quoted'
       returning id, spec, quote, status, created_at`,
      [id, identity.sub, identity.stage],
    );
    if (rows[0]) return json({ job: present(rows[0]) });
    const existing = await load(id, identity.sub, identity.stage);
    if (!existing) return json({ error: "No ticket with that id on your desk." }, 404);
    return json({ job: existing });
  } catch (error) {
    console.error("print.order", error instanceof Error ? error.message : "failed");
    return json({ error: "The ticket could not be updated." }, 500);
  }
}

async function load(id: string, owner: string, stage: string) {
  const rows = await sql<JobRow>(
    "select id, spec, quote, status, created_at from print_jobs where id = $1 and owner = $2 and stage = $3",
    [id, owner, stage],
  );
  return rows[0] ? present(rows[0]) : null;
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
