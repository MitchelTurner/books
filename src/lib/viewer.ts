import { requireIdentity } from "../../cursor/identity.js";

export type Viewer = {
  sub: string;
  name: string;
  kind: "person" | "key";
  stage: "preview" | "production";
  simulated: boolean;
};

type IdentityShape = {
  verified?: boolean;
  sub?: unknown;
  name?: unknown;
  kind?: unknown;
  stage?: unknown;
  simulated?: unknown;
};

export async function viewer(request: Request): Promise<Viewer | Response> {
  const identity = (await requireIdentity(request)) as IdentityShape | Response;
  if (identity instanceof Response) return identity;
  if (!identity.verified || typeof identity.sub !== "string" || identity.sub === "") {
    return Response.json({ error: "Sign in to open this desk." }, { status: 401, headers: PRIVATE });
  }
  return {
    sub: identity.sub,
    name: typeof identity.name === "string" ? identity.name : "",
    kind: identity.kind === "key" ? "key" : "person",
    stage: identity.stage === "preview" ? "preview" : "production",
    simulated: identity.simulated === true,
  };
}

export const PRIVATE = {
  "cache-control": "private, no-store",
} as const;

export function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: PRIVATE });
}
