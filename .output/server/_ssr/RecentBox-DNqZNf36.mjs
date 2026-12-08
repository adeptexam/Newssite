import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { S as TrendingUp, an as Eye, gn as Clock } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { _ as usePublishedPosts, c as toNepaliDigits, l as totalViews, s as timeAgoNp, t as FALLBACK_IMAGE, y as useTrendingPosts } from "./useNews-PwtVzm2N.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/RecentBox-DNqZNf36.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RANGES = [
	{
		label: "२४ घण्टा",
		days: 1
	},
	{
		label: "यो साता",
		days: 7
	},
	{
		label: "यो महिना",
		days: 30
	}
];
var PopularBox = ({ editorial = false }) => {
	const [idx, setIdx] = (0, import_react.useState)(0);
	const { data: posts = [] } = useTrendingPosts(RANGES[idx]?.days ?? RANGES[0].days, 6);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: editorial ? "overflow-hidden border-t-2 border-nav-accent" : "ok-surface overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `flex items-center gap-2 px-4 py-3 ${editorial ? "bg-nav-muted text-nav-ink" : "bg-primary text-primary-foreground"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-bold text-[15px] uppercase tracking-wider",
					children: "ट्रेन्डिङ"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex border-b border-border",
				children: RANGES.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					"aria-pressed": i === idx,
					onClick: () => setIdx(i),
					className: `h-10 flex-1 rounded-none px-1 py-2 text-[13px] font-bold transition-colors ${i === idx ? editorial ? "bg-accent-soft text-nav-brand border-b-2 border-nav-brand hover:bg-accent-soft hover:text-nav-brand" : "bg-accent-soft text-accent border-b-2 border-accent hover:bg-accent-soft hover:text-accent" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`,
					children: r.label
				}, r.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "p-4 space-y-3.5",
				children: [posts.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
					to: `/post/${p.slug}`,
					className: "flex items-start gap-3 group",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `shrink-0 text-sm font-extrabold w-6 ${editorial ? "text-nav-brand" : "text-accent"}`,
						children: toNepaliDigits(String(i + 1).padStart(2, "0"))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `block text-sm leading-relaxed transition-colors line-clamp-2 ${editorial ? "text-nav-ink group-hover:text-nav-brand" : "text-foreground group-hover:text-accent"}`,
							children: p.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-0.5 flex items-center gap-1 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3 h-3" }),
								" ",
								toNepaliDigits(totalViews(p))
							]
						})]
					})]
				}) }, p.id)), !posts.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm text-muted-foreground",
					children: "अहिले कुनै समाचार छैन।"
				})]
			})
		]
	});
};
/** भर्खरै — the newest published stories, newest first. */
var RecentBox = ({ limit = 6, editorial = false }) => {
	const { data: posts = [] } = usePublishedPosts(20);
	const list = posts.slice(0, limit);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: editorial ? "overflow-hidden border-t-2 border-nav-accent" : "ok-surface overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `flex items-center gap-2 px-4 py-3 ${editorial ? "bg-nav-muted text-nav-ink" : "ok-ink-band"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-bold text-sm uppercase tracking-wider",
				children: "भर्खरै"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
			className: "p-4 space-y-3.5",
			children: [list.map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
				to: `/post/${post.slug}`,
				className: "flex items-start gap-3 group",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: post.image_url || FALLBACK_IMAGE,
					alt: "",
					loading: "lazy",
					className: "w-16 h-12 rounded-md object-cover shrink-0"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `block text-sm leading-relaxed transition-colors line-clamp-2 ${editorial ? "text-nav-ink group-hover:text-nav-brand" : "text-foreground group-hover:text-primary"}`,
						children: post.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-[11px] text-muted-foreground mt-0.5",
						children: timeAgoNp(post.published_at ?? post.created_at)
					})]
				})]
			}) }, post.id)), !list.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "text-sm text-muted-foreground",
				children: "अहिले कुनै समाचार छैन।"
			})]
		})]
	});
};
//#endregion
export { RecentBox as n, PopularBox as t };
