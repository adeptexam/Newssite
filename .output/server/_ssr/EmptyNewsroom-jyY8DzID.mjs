import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { Hn as ArrowRight, ut as Newspaper } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/EmptyNewsroom-jyY8DzID.js
var import_jsx_runtime = require_jsx_runtime();
var EmptyNewsroom = ({ title = "अझै कुनै समाचार प्रकाशित छैन", description = "नयाँ समाचार प्रकाशित भएपछि यहाँ देखिनेछ।", actionHref = "/", actionLabel = "होमपेजमा जानुहोस्" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "border-y border-border bg-surface p-10 text-center md:p-14",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "grid place-items-center w-14 h-14 mx-auto rounded-xl bg-secondary text-accent",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Newspaper, { className: "w-7 h-7" })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mt-5 text-2xl font-extrabold text-foreground",
			children: title
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mx-auto mt-2 max-w-md text-muted-foreground",
			children: description
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
			to: actionHref,
			className: "mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors",
			children: [
				actionLabel,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })
			]
		})
	]
});
//#endregion
export { EmptyNewsroom as t };
