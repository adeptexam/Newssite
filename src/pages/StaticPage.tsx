import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import SiteLayout from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { sanitizeHtml } from "@/components/RichTextEditor";
import { BRAND } from "@/lib/brand";
import { setCanonical } from "@/lib/seo";
import { STATIC_DEFAULTS, type StaticSlug } from "@/lib/staticPages";
import NotFound from "@/pages/NotFound";

/** About / Contact / Advertise / Privacy / Terms — copy editable from the newsroom. */
const StaticPage = ({ slug, custom = false }: { slug: string; custom?: boolean | undefined }) => {
  const fallback = custom ? { title: "", content: "", description: "" } : STATIC_DEFAULTS[slug as StaticSlug];
  const { data, isLoading } = useQuery({
    queryKey: ["site-page", slug],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_pages")
        .select("title,content,seo_description,updated_at,featured_image")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const title = data?.title || fallback.title;
  const content = data?.content || fallback.content;
  const description = data?.seo_description || fallback.description;

  // Count one real view per page per browser session.
  useEffect(() => {
    const key = `pv:${slug}`;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch { /* storage blocked */ }
    // The request only runs once it is awaited/then-ed.
    supabase.rpc("record_page_view", { _slug: slug }).then(({ error }) => { if (error) sessionStorage.removeItem(key); });
  }, [slug]);

  useEffect(() => {
    document.title = `${title} | ${BRAND.name}`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    setCanonical(custom ? `/page/${slug}` : `/${slug}`);
    const tags = { "og:title": `${title} | ${BRAND.name}`, "og:description": description, "og:type": "website", "og:image": data?.featured_image || "", "twitter:card": data?.featured_image ? "summary_large_image" : "summary", "twitter:image": data?.featured_image || "" };
    const previous = Object.keys(tags).map((key) => ({ key, el: document.head.querySelector(`meta[property="${key}"],meta[name="${key}"]`), content: document.head.querySelector(`meta[property="${key}"],meta[name="${key}"]`)?.getAttribute("content") }));
    Object.entries(tags).forEach(([key, value]) => { let el = document.head.querySelector(`meta[property="${key}"],meta[name="${key}"]`); if (!el) { el = document.createElement("meta"); el.setAttribute(key.startsWith("og:") ? "property" : "name", key); document.head.append(el); } el.setAttribute("content", value); });
    return () => previous.forEach(({ key, el, content }) => { const current = document.head.querySelector(`meta[property="${key}"],meta[name="${key}"]`); if (el) current?.setAttribute("content", content || ""); else current?.remove(); });
  }, [title, description, slug, custom, data?.featured_image]);

  if (custom && !isLoading && !data) return <NotFound />;

  return (
    <SiteLayout>
      <div className="ok-ink-band">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <h1 className="text-3xl font-extrabold md:text-4xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-primary-foreground/70">{description}</p>
        </div>
      </div>
      <main className="container mx-auto px-4 py-8 md:py-12">
        {data?.featured_image && <img src={data.featured_image} alt={title} className="mx-auto mb-8 aspect-video w-full max-w-3xl rounded-md object-cover" />}
        {isLoading ? (
          <div className="mx-auto h-64 max-w-3xl animate-pulse rounded-md bg-muted" />
        ) : (
          <article
            className="ok-prose mx-auto max-w-3xl"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
          />
        )}
      </main>
    </SiteLayout>
  );
};

export default StaticPage;
