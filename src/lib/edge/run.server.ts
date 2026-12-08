import { getRequestHeader } from "@tanstack/react-start/server";

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export type EdgeResult = { status: number; body: { [key: string]: Json } };

/** Runs a ported request handler with the caller's auth, origin and client IP, returning its JSON body and status. */
export async function runEdge(handle: (req: Request) => Promise<Response>, data: unknown): Promise<EdgeResult> {
  const headers = new Headers({ "Content-Type": "application/json" });
  const copy = (name: string, value: string | undefined) => { if (value) headers.set(name, value); };
  copy("Authorization", getRequestHeader("authorization"));
  copy("origin", getRequestHeader("origin"));
  copy("x-forwarded-for", getRequestHeader("cf-connecting-ip") ?? getRequestHeader("x-forwarded-for"));
  copy("X-Lovable-AIG-Run-ID", getRequestHeader("x-lovable-aig-run-id"));
  const res = await handle(new Request("http://internal/fn", { method: "POST", headers, body: JSON.stringify(data ?? {}) }));
  const text = await res.text();
  let body: { [key: string]: Json } = {};
  try { body = text ? (JSON.parse(text) as { [key: string]: Json }) : {}; } catch { body = { error: text || "Request failed" }; }
  return { status: res.status, body };
}
