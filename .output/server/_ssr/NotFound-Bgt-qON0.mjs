import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { r as SiteLayout } from "./SiteLayout-BFLtttxP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/NotFound-Bgt-qON0.js
var import_jsx_runtime = require_jsx_runtime();
var NotFound = () => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, {
		content: { kind: "notfound" },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-screen flex items-center justify-center bg-background text-foreground",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-4xl font-bold mb-4",
						children: "404"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xl text-muted-foreground mb-4",
						children: "Oops! Page not found"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "text-accent hover:text-primary underline",
						children: "Return to Home"
					})
				]
			})
		})
	});
};
//#endregion
export { NotFound as t };
