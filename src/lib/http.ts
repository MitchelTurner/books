import { json } from "./viewer";

export async function readJson(request: Request, max = 1_200_000): Promise<unknown | Response> {
  let raw = "";
  try {
    raw = await request.text();
  } catch {
    return json({ error: "The desk could not read that request." }, 400);
  }
  if (raw.length > max) return json({ error: "That is too large for this desk." }, 413);
  if (raw.trim() === "") return json({ error: "Send a JSON body." }, 400);
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return json({ error: "Send valid JSON." }, 400);
  }
}

export function isResponse(value: unknown): value is Response {
  return value instanceof Response;
}
