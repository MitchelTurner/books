import { parseBook } from "../../../../lib/book";
import { suggestFieldwork, tailoredFieldwork } from "../../../../lib/fieldwork";
import { isResponse, readJson } from "../../../../lib/http";
import { json, viewer } from "../../../../lib/viewer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  const body = await readJson(request);
  if (isResponse(body)) return body;
  const record = body && typeof body === "object" ? (body as { book?: unknown; all?: unknown }) : null;
  const book = parseBook(record && "book" in (record as object) ? (record as { book?: unknown }).book ?? record : record);
  if (!book) return json({ error: "Send a manuscript." }, 400);
  const all = Boolean(record && typeof record === "object" && "all" in record && (record as { all?: unknown }).all);
  return json({ assignments: all ? suggestFieldwork(book) : tailoredFieldwork(book) });
}
