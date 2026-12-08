import { createFileRoute } from "@tanstack/react-router";

/** Same-address copy of the live Google News sitemap so search engines and readers never see the backend address. */
export const Route = createFileRoute("/news-sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const base = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
        const res = await fetch(`${base}/functions/v1/feeds?type=news`);
        if (!res.ok) return new Response("Feed unavailable", { status: 502 });
        return new Response(await res.text(), {
          headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=600" },
        });
      },
    },
  },
});
