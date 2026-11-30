import { parseBook } from "../../../lib/book";
import { sql } from "../../../lib/db";
import { json, viewer } from "../../../lib/viewer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Row = { id: string; document: unknown; updated_at: string | Date };

export async function GET(request: Request) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  try {
    const rows = await sql<Row>(
      "select id, document, updated_at from manuscripts where owner = $1 and stage = $2 order by updated_at desc",
      [identity.sub, identity.stage],
    );
    const books = rows
      .map((row) => parseBook(unwrap(row.document)))
      .filter((book) => book !== null);
    return json({ books });
  } catch (error) {
    console.error("books.list", error instanceof Error ? error.message : "failed");
    return json({ error: "The shelf could not be opened." }, 500);
  }
}

function unwrap(document: unknown): unknown {
  if (typeof document === "string") {
    try {
      return JSON.parse(document) as unknown;
    } catch {
      return null;
    }
  }
  return document;
}
