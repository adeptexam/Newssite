// Serves uploaded fonts from private storage with year-long immutable caching.
// URLs are versioned (unique file path + ?v=), so a replaced font always gets a new URL.
import { createClient } from "npm:@supabase/supabase-js@2";

const TYPES: Record<string, string> = { woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", otf: "font/otf" };
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "GET") return new Response("method not allowed", { status: 405, headers: cors });
  const p = new URL(req.url).searchParams.get("p") ?? "";
  const m = /^fonts\/[0-9a-f-]{36}\.(woff2|woff|ttf|otf)$/.exec(p);
  if (!m) return new Response("not found", { status: 404, headers: cors });

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await db.storage.from("site-assets").download(p);
  if (error || !data) return new Response("not found", { status: 404, headers: { ...cors, "Cache-Control": "no-store" } });

  return new Response(data, {
    headers: {
      ...cors,
      "Content-Type": TYPES[m[1]],
      "Cache-Control": "public, max-age=31536000, immutable",
      "Timing-Allow-Origin": "*",
    },
  });
});
