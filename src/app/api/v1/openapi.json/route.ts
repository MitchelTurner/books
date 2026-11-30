import { json, viewer } from "../../../../lib/viewer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  return json({
    openapi: "3.0.3",
    info: {
      title: "Folio Press",
      version: "2026",
      description:
        "Print-on-demand tickets, story notes, fieldwork, and publisher matches for the signed-in writer. Quotes use the Folio Press rate card. A production plant is not connected.",
    },
    paths: {
      "/api/v1/print": {
        post: { summary: "Price a book and store a ticket." },
        get: { summary: "List this writer's tickets." },
      },
      "/api/v1/print/{id}": {
        get: { summary: "Read one ticket." },
        post: { summary: "Send { status: ordered } to mark the ticket ordered." },
      },
      "/api/v1/rate-card": { get: { summary: "Read the Folio Press rate card." } },
      "/api/v1/craft": { post: { summary: "Suggest revisions for a manuscript." } },
      "/api/v1/fieldwork": { post: { summary: "Suggest real-world assignments for a manuscript." } },
      "/api/v1/publishers": { post: { summary: "Rank publishers for a genre and length." } },
    },
  });
}
