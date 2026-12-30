import { BRAND } from "./brand";
import type { Post } from "./news";
import { readOptimization } from "./articleOptimization";
/** Shared route metadata and legacy static-page helpers. */
export const SITE_URL = "https://newsify-your-spot.lovable.app";

export function setCanonical(path: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = SITE_URL + path;
  let og = document.head.querySelector('meta[property="og:url"]');
  if (!og) {
    og = document.createElement("meta");
    og.setAttribute("property", "og:url");
    document.head.appendChild(og);
  }
  og.setAttribute("content", SITE_URL + path);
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
      inLanguage: "ne-NP",
      contentLocation: { "@type": "Place", name: "Nepal" },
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

export type ArticleHeadInput = Pick<Post, "title" | "slug" | "meta_title" | "meta_description" | "excerpt" | "content" | "image_url" | "published_at" | "updated_at" | "author_name" | "author_id" | "categories" | "source_url" | "seo_keywords" | "optimization_data">;

export function articleHead(post: ArticleHeadInput) {
  const data = readOptimization(post.optimization_data);
  const t = data?.technical;
  const title = `${post.meta_title || post.title} | ${BRAND.name}`;
  const description = post.meta_description || post.excerpt || post.title;
  const url = `${SITE_URL}/post/${post.slug}`;
  const schemas = newsArticleSchema({ title: post.title, slug: post.slug, excerpt: description,
    image: post.image_url, publishedAt: post.published_at, updatedAt: post.updated_at,
    author: t?.author_name || post.author_name || BRAND.name, authorId: post.author_id, category: post.categories,
    publisherName: t?.publisher_name || BRAND.name, publisherLogo: BRAND.logo });
  const article = schemas[0];
  const citation = t?.citation || post.source_url;
  const structured = { ...article, "@type": data?.schema_type ?? "NewsArticle", headline: t?.headline || post.title, description: t?.description || description,
    inLanguage: t?.language || (/[\u0900-\u097f]/.test(post.content ?? post.title) ? "ne" : "en"),
    keywords: (post.seo_keywords ?? []).join(", "),
    ...(citation && /^https?:\/\//.test(citation) ? { citation } : {}),
    ...(data ? { mentions: [...data.people.map((name) => ({ "@type": "Person", name })), ...data.organizations.map((name) => ({ "@type": "Organization", name })), ...data.locations.map((name) => ({ "@type": "Place", name }))] } : {}),
  };
  const breadcrumb = schemas[1];
  const crumbs = breadcrumb && "itemListElement" in breadcrumb ? breadcrumb.itemListElement : undefined;
  const structuredCrumbs = { ...breadcrumb, itemListElement: crumbs?.map((c, i) => ({ ...c,
    name: i === 0 ? t?.home_label || c.name : i === 1 && post.categories ? t?.category_label || c.name : c.name,
  })) };
  return {
    meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: t?.og_title || title },
      { property: "og:description", content: t?.og_description || description }, { property: "og:type", content: "article" },
      { property: "og:url", content: url }, { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: t?.twitter_title || title }, { name: "twitter:description", content: t?.twitter_description || description },
      ...(post.image_url?.startsWith("https://") ? [{ property: "og:image", content: post.image_url }, { name: "twitter:image", content: post.image_url }] : []),
      ...(post.published_at ? [{ property: "article:published_time", content: post.published_at }] : []),
      ...(post.updated_at ? [{ property: "article:modified_time", content: post.updated_at }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify([structured, structuredCrumbs]).replace(/</g, "\\u003c") }],
  };
}
