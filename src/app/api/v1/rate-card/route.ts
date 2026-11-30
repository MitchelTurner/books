import { BINDINGS, PAPERS, TRIMS } from "../../../../lib/print";
import { json, viewer } from "../../../../lib/viewer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  return json({
    rateCard: "folio-press-2026",
    currency: "usd",
    trims: TRIMS,
    papers: PAPERS,
    bindings: BINDINGS,
    pageUsd: { bw: 0.015, color: 0.049 },
    minimumPages: 24,
    maximumPages: 800,
    shipping: "4.25 + 0.35 per copy, an estimate on this rate card",
    fulfillment: "Tickets are priced and stored for the signed-in writer. A production plant is not connected.",
  });
}
