import { json, viewer } from "../../../lib/viewer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const identity = await viewer(request);
  if (identity instanceof Response) return identity;
  return json({
    name: identity.name,
    kind: identity.kind,
    simulated: identity.simulated,
  });
}
