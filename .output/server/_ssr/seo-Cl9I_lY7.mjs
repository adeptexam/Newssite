import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/seo-Cl9I_lY7.js
/** Small helpers that keep per-page head tags (canonical, JSON-LD) in sync. */
function siteOrigin() {
	const configured = {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/"
	}["VITE_SITE_URL"] || (typeof processModule !== "undefined" ? processModule.env["SITE_URL"] : void 0);
	if (configured) return String(configured).replace(/\/$/, "");
	if (typeof window !== "undefined") return window.location.origin;
	return "http://127.0.0.1:8080";
}
var SITE_URL = siteOrigin();
function setCanonical(path) {
	let el = document.head.querySelector("link[rel=\"canonical\"]");
	if (!el) {
		el = document.createElement("link");
		el.rel = "canonical";
		document.head.appendChild(el);
	}
	el.href = siteOrigin() + path;
	let og = document.head.querySelector("meta[property=\"og:url\"]");
	if (!og) {
		og = document.createElement("meta");
		og.setAttribute("property", "og:url");
		document.head.appendChild(og);
	}
	og.setAttribute("content", siteOrigin() + path);
}
/** Replaces the page-level structured data block. Pass null to remove it. */
function setJsonLd(data) {
	const id = "page-jsonld";
	document.getElementById(id)?.remove();
	if (!data) return;
	const s = document.createElement("script");
	s.type = "application/ld+json";
	s.id = id;
	s.textContent = JSON.stringify(data);
	document.head.appendChild(s);
}
function newsArticleSchema(a) {
	const url = `${SITE_URL}/post/${a.slug}`;
	const crumbs = [
		{
			name: "होमपेज",
			item: SITE_URL + "/"
		},
		...a.category ? [{
			name: a.category.name_np,
			item: `${SITE_URL}/category/${a.category.slug}`
		}] : [],
		{
			name: a.title,
			item: url
		}
	];
	return [{
		"@context": "https://schema.org",
		"@type": "NewsArticle",
		headline: a.title.slice(0, 110),
		description: a.excerpt?.slice(0, 300) || void 0,
		image: a.image ? [a.image] : void 0,
		datePublished: a.publishedAt || void 0,
		dateModified: a.updatedAt || a.publishedAt || void 0,
		inLanguage: "ne",
		mainEntityOfPage: {
			"@type": "WebPage",
			"@id": url
		},
		articleSection: a.category?.name_np,
		author: {
			"@type": "Person",
			name: a.author,
			url: a.authorId ? `${SITE_URL}/author/${a.authorId}` : void 0
		},
		publisher: {
			"@type": "NewsMediaOrganization",
			name: a.publisherName,
			logo: {
				"@type": "ImageObject",
				url: a.publisherLogo
			}
		}
	}, {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: crumbs.map((c, i) => ({
			"@type": "ListItem",
			position: i + 1,
			name: c.name,
			item: c.item
		}))
	}];
}
//#endregion
export { setCanonical as n, setJsonLd as r, newsArticleSchema as t };
