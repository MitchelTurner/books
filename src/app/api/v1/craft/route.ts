import { analyzeBook } from "../../../../lib/analyze";
import { parseBook } from "../../../../lib/book";
import { isResponse, readJson } from "../../../../lib/http";
import { json, viewer } from "../../../../lib/viewer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  const body = await readJson(request);
  if (isResponse(body)) return body;
  const record = body && typeof body === "object" ? (body as { book?: unknown }).book ?? body : null;
  const book = parseBook(record);
  if (!book) return json({ error: "Send a manuscript to read." }, 400);
  return json({ suggestions: analyzeBook(book) });
}
