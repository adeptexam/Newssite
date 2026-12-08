import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as WifiOff } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Skeletons-B3gX9oKz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var bar = "animate-pulse rounded-sm bg-muted";
/** After 15s of loading, a fixed bottom bar with a steady Retry button (fixed so pulsing placeholders can't move it). */
function SlowLoadNotice() {
	const admin = typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
	const [slow, setSlow] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const t = window.setTimeout(() => setSlow(true), 15e3);
		return () => window.clearTimeout(t);
	}, []);
	if (!slow) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-x-0 bottom-0 z-[70] flex flex-wrap items-center justify-center gap-3 border-t border-border bg-card p-4 text-sm text-foreground shadow-lg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: admin ? "This is taking longer than usual. Check your connection." : "लोड हुन धेरै समय लाग्यो। इन्टरनेट जडान जाँच्नुहोस्।" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => window.location.reload(),
			className: "min-h-11 min-w-[120px] rounded-md bg-accent px-4 py-2 font-semibold text-accent-foreground",
			children: admin ? "Retry" : "फेरि प्रयास गर्नुहोस्"
		})]
	});
}
/** Newsroom content-area placeholder; sidebar and top bar stay mounted around it. */
function AdminContentSkeleton() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		"aria-label": "Loading",
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `${bar} h-8 w-1/3` }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `${bar} h-64 w-full rounded-lg` }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlowLoadNotice, {})
		]
	});
}
/** Route-switch placeholder shaped like a news page so the screen never flashes blank. */
function PageSkeleton() {
	const admin = typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		"aria-label": admin ? "Loading" : "लोड हुँदैछ",
		className: "min-h-[100svh]",
		children: [!admin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-14 border-b border-border bg-card sm:h-16" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto space-y-6 px-4 py-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlowLoadNotice, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `${bar} h-8 w-2/3 max-w-xl` }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `${bar} aspect-video w-full rounded-lg` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `${bar} h-5 w-11/12` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `${bar} h-5 w-3/4` })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-4",
						children: [
							0,
							1,
							2
						].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `${bar} h-16 w-24 shrink-0 rounded-md` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `${bar} h-4 w-full` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `${bar} h-4 w-2/3` })]
							})]
						}, i))
					})]
				})
			]
		})]
	});
}
/** Pulsing rows for newsroom tables while data loads. */
function TableRowsSkeleton({ cols, rows = 5 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: Array.from({ length: rows }, (_, r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
		"aria-hidden": "true",
		children: Array.from({ length: cols }, (_, c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
			className: "px-3 py-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `${bar} h-4 ${c === 1 ? "w-48" : "w-16"}` })
		}, c))
	}, r)) });
}
/** Small notice when the device loses its connection; already-loaded pages keep working. */
function OfflineBanner() {
	const [offline, setOffline] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setOffline(!navigator.onLine);
		const on = () => setOffline(false);
		const off = () => setOffline(true);
		window.addEventListener("online", on);
		window.addEventListener("offline", off);
		return () => {
			window.removeEventListener("online", on);
			window.removeEventListener("offline", off);
		};
	}, []);
	if (!offline) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		className: "fixed inset-x-0 bottom-0 z-[60] flex items-center justify-center gap-2 bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "h-4 w-4" }), " इन्टरनेट जडान छैन — जडान फर्किएपछि नयाँ समाचार आफैं आउनेछ।"]
	});
}
//#endregion
export { TableRowsSkeleton as i, OfflineBanner as n, PageSkeleton as r, AdminContentSkeleton as t };
