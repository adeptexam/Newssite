type EdgeResult = { status: number; body: { [key: string]: unknown } };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Data = any;

/** Calls a server function and returns the same { data, error } shape the app used with backend function calls. */
export async function invokeServerFn(
  fn: (opts: { data: Record<string, unknown> }) => Promise<EdgeResult>,
  body: Record<string, unknown> = {},
): Promise<{ data: Data; error: (Error & { context?: Response | undefined }) | null }> {
  try {
    const { status, body: data } = await fn({ data: body });
    if (status >= 400) {
      const msg = typeof data["error"] === "string" ? data["error"] : `Request failed (${status})`;
      const error = Object.assign(new Error(msg), { context: new Response(JSON.stringify(data), { status }) });
      return { data, error };
    }
    return { data, error: null };
  } catch (e) {
    return { data: null, error: e instanceof Error ? e : new Error(String(e)) };
  }
}
