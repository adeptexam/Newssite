import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { _ as usePublishedPosts } from "./useNews-PwtVzm2N.mjs";
import { t as NewsCard } from "./NewsCard-Dpyq9JQu.mjs";
import { r as SiteLayout } from "./SiteLayout-BFLtttxP.mjs";
import { t as Sidebar } from "./Sidebar-CC8dFGv9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/latest-ouIVZEDg.js
var import_jsx_runtime = require_jsx_runtime();
var LatestPage = () => {
	const { data: posts = [], isLoading } = usePublishedPosts(100);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteLayout, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ok-ink-band",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto py-8 md:py-12",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl md:text-4xl font-extrabold",
				children: "ताजा अपडेट"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1.5 text-sm text-primary-foreground/60 uppercase tracking-[0.2em]",
				children: "Latest updates"
			})]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "container mx-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:col-span-8 min-w-0",
			children: [
				isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 rounded-xl bg-muted animate-pulse" }),
				!isLoading && !posts.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "ok-surface p-10 text-center text-muted-foreground",
					children: "अहिले कुनै समाचार छैन।"
				}),
				posts.map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
					post,
					variant: "wide"
				}, post.id))
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lg:col-span-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sidebar, { trending: posts })
		})]
	})] });
};
var SplitComponent = LatestPage;
//#endregion
export { SplitComponent as component };
