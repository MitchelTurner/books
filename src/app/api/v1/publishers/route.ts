import { parseBook } from "../../../../lib/book";
import { isResponse, readJson } from "../../../../lib/http";
import { matchPublishers, QUERY_RESOURCES } from "../../../../lib/publishers";
import { countBook } from "../../../../lib/text";
import { json, viewer } from "../../../../lib/viewer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  const body = await readJson(request);
  if (isResponse(body)) return body;
  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  if (!record) return json({ error: "Send a manuscript or a genre and a word count." }, 400);
  if (record.book || record.chapters) {
    const book = parseBook(record.book ?? record);
    if (!book) return json({ error: "That manuscript could not be read." }, 400);
    return json({
      matches: matchPublishers({ genre: book.genre, words: countBook(book), comps: book.comps }),
      resources: QUERY_RESOURCES,
    });
  }
  const genre = typeof record.genre === "string" ? record.genre : "";
  const words = typeof record.words === "number" ? record.words : 0;
  const comps = typeof record.comps === "string" ? record.comps : "";
  if (!genre) return json({ error: "Send a genre." }, 400);
  return json({ matches: matchPublishers({ genre, words, comps }), resources: QUERY_RESOURCES });
}
