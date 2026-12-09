/** Small helpers that keep per-page head tags (canonical, JSON-LD) in sync. */
function siteOrigin() {
  const configured = import.meta.env["VITE_SITE_URL"] || (typeof process !== "undefined" ? process.env["SITE_URL"] : undefined);
  if (configured) return String(configured).replace(/\/$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "http://127.0.0.1:8080";
}

export const SITE_URL = siteOrigin();

export function setCanonical(path: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = siteOrigin() + path;
  let og = document.head.querySelector('meta[property="og:url"]');
  if (!og) {
    og = document.createElement("meta");
    og.setAttribute("property", "og:url");
    document.head.appendChild(og);
  }
  og.setAttribute("content", siteOrigin() + path);
}

/** Replaces the page-level structured data block. Pass null to remove it. */
export function setJsonLd(data: object | object[] | null) {
  const id = "page-jsonld";
  document.getElementById(id)?.remove();
  if (!data) return;
  const s = document.createElement("script");
  s.type = "application/ld+json";
  s.id = id;
  s.textContent = JSON.stringify(data);
  document.head.appendChild(s);
}

interface ArticleInput {
  title: string;
  slug: string;
  excerpt?: string | null | undefined;
  image?: string | null | undefined;
  publishedAt?: string | null | undefined;
  updatedAt?: string | null | undefined;
  author: string;
  authorId?: string | null | undefined;
  category?: { name_np: string; slug: string } | null | undefined;
  publisherName: string;
  publisherLogo: string;
}

export function newsArticleSchema(a: ArticleInput) {
  const url = `${SITE_URL}/post/${a.slug}`;
  const crumbs = [
    { name: "होमपेज", item: SITE_URL + "/" },
    ...(a.category ? [{ name: a.category.name_np, item: `${SITE_URL}/category/${a.category.slug}` }] : []),
    { name: a.title, item: url },
  ];
  return [
    {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: a.title.slice(0, 110),
      description: a.excerpt?.slice(0, 300) || undefined,
      image: a.image ? [a.image] : undefined,
      datePublished: a.publishedAt || undefined,
      dateModified: a.updatedAt || a.publishedAt || undefined,
      inLanguage: "ne",
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      articleSection: a.category?.name_np,
      author: {
        "@type": "Person",
        name: a.author,
        url: a.authorId ? `${SITE_URL}/author/${a.authorId}` : undefined,
      },
      publisher: {
        "@type": "NewsMediaOrganization",
        name: a.publisherName,
        logo: { "@type": "ImageObject", url: a.publisherLogo },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.item })),
    },
  ];
}
