import { parseBook } from "../../../../lib/book";
import { sql } from "../../../../lib/db";
import { isResponse, readJson } from "../../../../lib/http";
import { json, viewer } from "../../../../lib/viewer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Context) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  const body = await readJson(request);
  if (isResponse(body)) return body;
  const book = parseBook(body);
  if (!book || book.id !== id) return json({ error: "That manuscript could not be saved." }, 400);
  try {
    await sql(
      `insert into manuscripts (id, owner, stage, document, updated_at)
       values ($1, $2, $3, $4::jsonb, now())
       on conflict (id, owner, stage)
       do update set document = excluded.document, updated_at = now()
       where manuscripts.document->>'updatedAt' is null
          or manuscripts.document->>'updatedAt' <= excluded.document->>'updatedAt'`,
      [book.id, identity.sub, identity.stage, JSON.stringify(book)],
    );
    return json({ book });
  } catch (error) {
    console.error("books.put", error instanceof Error ? error.message : "failed");
    return json({ error: "The manuscript could not be saved." }, 500);
  }
}

export async function DELETE(request: Request, context: Context) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id)) return json({ error: "Unknown manuscript." }, 400);
  try {
    await sql("delete from manuscripts where id = $1 and owner = $2 and stage = $3", [
      id,
      identity.sub,
      identity.stage,
    ]);
    return json({ ok: true });
  } catch (error) {
    console.error("books.delete", error instanceof Error ? error.message : "failed");
    return json({ error: "The manuscript could not be removed." }, 500);
  }
}
