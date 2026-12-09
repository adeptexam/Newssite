import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as BRAND } from "./brand-BQ5g5CjJ.mjs";
import { n as sanitizeHtml } from "./RichTextEditor-DNKXsu1m.mjs";
import { r as SiteLayout } from "./SiteLayout-BcYVXOrM.mjs";
import { n as setCanonical } from "./seo-Buo5aJFm.mjs";
import { t as NotFound } from "./NotFound-EA2cGu4L.mjs";
import { t as STATIC_DEFAULTS } from "./staticPages-C2plQRSC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/StaticPage-XwNIDJSL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** About / Contact / Advertise / Privacy / Terms — copy editable from the newsroom. */
var StaticPage = ({ slug, custom = false }) => {
	const fallback = custom ? {
		title: "",
		content: "",
		description: ""
	} : STATIC_DEFAULTS[slug];
	const { data, isLoading } = useQuery({
		queryKey: ["site-page", slug],
		staleTime: 3e5,
		queryFn: async () => {
			const { data, error } = await supabase.from("site_pages").select("title,content,seo_description,updated_at,featured_image").eq("slug", slug).maybeSingle();
			if (error) throw error;
			return data;
		}
	});
	const title = data?.title || fallback.title;
	const content = data?.content || fallback.content;
	const description = data?.seo_description || fallback.description;
	(0, import_react.useEffect)(() => {
		const key = `pv:${slug}`;
		try {
			if (sessionStorage.getItem(key)) return;
			sessionStorage.setItem(key, "1");
		} catch {}
		supabase.rpc("record_page_view", { _slug: slug }).then(({ error }) => {
			if (error) sessionStorage.removeItem(key);
		});
	}, [slug]);
	(0, import_react.useEffect)(() => {
		document.title = `${title} | ${BRAND.name}`;
		document.querySelector("meta[name=\"description\"]")?.setAttribute("content", description);
		setCanonical(custom ? `/page/${slug}` : `/${slug}`);
		const tags = {
			"og:title": `${title} | ${BRAND.name}`,
			"og:description": description,
			"og:type": "website",
			"og:image": data?.featured_image || "",
			"twitter:card": data?.featured_image ? "summary_large_image" : "summary",
			"twitter:image": data?.featured_image || ""
		};
		const previous = Object.keys(tags).map((key) => ({
			key,
			el: document.head.querySelector(`meta[property="${key}"],meta[name="${key}"]`),
			content: document.head.querySelector(`meta[property="${key}"],meta[name="${key}"]`)?.getAttribute("content")
		}));
		Object.entries(tags).forEach(([key, value]) => {
			let el = document.head.querySelector(`meta[property="${key}"],meta[name="${key}"]`);
			if (!el) {
				el = document.createElement("meta");
				el.setAttribute(key.startsWith("og:") ? "property" : "name", key);
				document.head.append(el);
			}
			el.setAttribute("content", value);
		});
		return () => previous.forEach(({ key, el, content }) => {
			const current = document.head.querySelector(`meta[property="${key}"],meta[name="${key}"]`);
			if (el) current?.setAttribute("content", content || "");
			else current?.remove();
		});
	}, [
		title,
		description,
		slug,
		custom,
		data?.featured_image
	]);
	if (custom && !isLoading && !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteLayout, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ok-ink-band",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto px-4 py-8 md:py-12",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-extrabold md:text-4xl",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-2xl text-sm text-primary-foreground/70",
				children: description
			})]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "container mx-auto px-4 py-8 md:py-12",
		children: [data?.featured_image && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: data.featured_image,
			alt: title,
			className: "mx-auto mb-8 aspect-video w-full max-w-3xl rounded-md object-cover"
		}), isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto h-64 max-w-3xl animate-pulse rounded-md bg-muted" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
			className: "ok-prose mx-auto max-w-3xl",
			dangerouslySetInnerHTML: { __html: sanitizeHtml(content) }
		})]
	})] });
};
//#endregion
export { StaticPage as t };
