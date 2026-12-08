import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { d as useSlotAds, o as slotOffKey } from "./usePromoSlots-DWsUhpYO.mjs";
import { a as useSiteSettings } from "./useSettings-DCYc_62u.mjs";
import { HouseAd } from "./AdSlot-CNqIKMpa.mjs";
import { a as useLocation$1 } from "./router-compat-C4G70BxG.mjs";
import { r as X } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/FloatingAds-D07XVPwH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var POPUP_KEY = "popup-ad-seen";
var DAY = 864e5;
/** Once-a-day popup and a dismissible bottom banner; never shown inside the newsroom. */
var FloatingAds = () => {
	const { pathname, search } = useLocation$1();
	const designPreview = /preview(Header|Footer)=/.test(search);
	const { data: settings = {} } = useSiteSettings();
	const { data: popupAll = [] } = useSlotAds("popup");
	const { data: stickyAll = [] } = useSlotAds("sticky_bottom");
	const popupAds = settings[slotOffKey("popup")] === "true" ? [] : popupAll;
	const stickyAds = settings[slotOffKey("sticky_bottom")] === "true" ? [] : stickyAll;
	const [popupOpen, setPopupOpen] = (0, import_react.useState)(false);
	const [stickyOpen, setStickyOpen] = (0, import_react.useState)(true);
	const hidden = pathname.startsWith("/admin") || pathname.startsWith("/auth");
	(0, import_react.useEffect)(() => {
		if (hidden || !popupAds.length) return;
		const last = Number(localStorage.getItem(POPUP_KEY) || 0);
		if (Date.now() - last < DAY) return;
		const t = window.setTimeout(() => setPopupOpen(true), 2500);
		return () => window.clearTimeout(t);
	}, [hidden, popupAds.length]);
	const closePopup = () => {
		localStorage.setItem(POPUP_KEY, String(Date.now()));
		setPopupOpen(false);
	};
	const [left, setLeft] = (0, import_react.useState)(5);
	(0, import_react.useEffect)(() => {
		if (!popupOpen) return;
		setLeft(5);
		const onKey = (e) => e.key === "Escape" && closePopup();
		window.addEventListener("keydown", onKey);
		const tick = window.setInterval(() => setLeft((s) => s - 1), 1e3);
		const done = window.setTimeout(closePopup, 5e3);
		return () => {
			window.removeEventListener("keydown", onKey);
			window.clearInterval(tick);
			window.clearTimeout(done);
		};
	}, [popupOpen]);
	if (hidden || designPreview) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [popupOpen && popupAds[0] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[60] grid place-items-center bg-foreground/60 p-4",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "विज्ञापन",
		onClick: closePopup,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-[600px]",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: closePopup,
					"aria-label": "विज्ञापन बन्द गर्नुहोस्",
					className: "absolute -right-2 -top-2 z-10 grid h-10 w-10 place-items-center rounded-full bg-card text-foreground shadow-hover",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "absolute left-2 top-2 z-10 rounded-full bg-foreground/70 px-2.5 py-1 text-xs font-semibold text-background",
					children: [Math.max(left, 0), " सेकेन्डमा बन्द हुन्छ"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseAd, {
					ad: popupAds[0],
					slot: "popup",
					variant: "box"
				})
			]
		})
	}), stickyOpen && stickyAds[0] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-2 py-1.5 shadow-card backdrop-blur",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative mx-auto max-w-[728px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setStickyOpen(false),
				"aria-label": "ब्यानर बन्द गर्नुहोस्",
				className: "absolute -top-4 right-0 z-10 grid h-8 w-8 place-items-center rounded-full border border-border bg-card text-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseAd, {
				ad: stickyAds[0],
				slot: "sticky_bottom",
				variant: "wide"
			})]
		})
	})] });
};
//#endregion
export { FloatingAds as default };
