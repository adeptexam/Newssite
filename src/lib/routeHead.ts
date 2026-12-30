import { SITE_URL } from "./seo";

/** Common share metadata for leaf routes; article-specific SEO remains in the story page. */
export function routeHead(title: string, description: string, type = "website", path?: string) {
  const fullTitle = `${title} — RONB Update`;
  return { meta: [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: type },
    { name: "twitter:card", content: "summary_large_image" },
    ...(path ? [{ property: "og:url", content: SITE_URL + path }] : []),
  ], ...(path ? { links: [{ rel: "canonical", href: SITE_URL + path }] } : {}) };
}

type CategoryHeadInput = { name_np: string; slug: string; description?: string | null | undefined };

/** Each category gets its own title, description, address and breadcrumb instead of one shared set. */
export function categoryHead(category: CategoryHeadInput, parent?: CategoryHeadInput | null) {
  const path = `/category/${category.slug}`;
  const crumbs = [
    { name: "होमपेज", path: "/" },
    ...(parent ? [{ name: parent.name_np, path: `/category/${parent.slug}` }] : []),
    { name: category.name_np, path },
  ];
  return {
    ...routeHead(`${category.name_np} समाचार`, category.description?.trim() || `${category.name_np} सम्बन्धी पछिल्ला समाचार र अपडेट RONB Update मा पढ्नुहोस्।`, "website", path),
    scripts: [{ type: "application/ld+json", children: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: SITE_URL + c.path })),
    }).replace(/</g, "\\u003c") }],
  };
}
