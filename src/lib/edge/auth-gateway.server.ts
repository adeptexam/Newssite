/** Password sign-in, sign-up and reset go to the local SQLite newsroom. */

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const api = () => (process.env["LOCAL_API_URL"] || "http://127.0.0.1:8000").replace(/\/$/, "");

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok");
  if (req.method !== "POST") return json({ error: "अमान्य अनुरोध" }, 405);
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown";
  try {
    const response = await fetch(`${api()}/auth/gateway`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Forwarded-For": ip },
      body: await req.text(),
    });
    return new Response(await response.text(), {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error instanceof Error ? error.message : "auth gateway");
    return json({ error: "अहिले सेवा उपलब्ध छैन" }, 503);
  }
}
