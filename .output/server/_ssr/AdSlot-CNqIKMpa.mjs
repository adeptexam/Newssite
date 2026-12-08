import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as supabase } from "./client-BqXUOM6H.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { d as useSlotAds, i as demoAdSize, n as SLOT_INFO, o as slotOffKey, r as demoAdImage } from "./usePromoSlots-DWsUhpYO.mjs";
import { a as useSiteSettings, t as adsenseSlotKey } from "./useSettings-DCYc_62u.mjs";
import { t as purify_default } from "../_libs/dompurify.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdSlot-CNqIKMpa.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function deviceKind() {
	if (typeof window === "undefined") return "desktop";
	const w = window.innerWidth;
	return w < 768 ? "mobile" : w < 1024 ? "tablet" : "desktop";
}
/** Fire-and-forget performance ping for an ad placement. */
function logAdEvent(slot, kind, adId, source = "house") {
	supabase.rpc("log_ad_event", {
		_ad_id: adId,
		_slot: slot,
		_kind: kind,
		_source: source,
		_device: deviceKind()
	}).then(() => void 0);
}
var scriptLoaded = false;
function loadAdSense(client) {
	if (scriptLoaded || typeof document === "undefined") return;
	scriptLoaded = true;
	const s = document.createElement("script");
	s.async = true;
	s.crossOrigin = "anonymous";
	s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
	document.head.appendChild(s);
}
/** Google AdSense unit used when the newsroom has not placed its own banner. */
var AdSenseUnit = ({ client, unit, slot, variant = "wide" }) => {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		loadAdSense(client);
		try {
			(window.adsbygoogle = window.adsbygoogle || []).push({});
		} catch {}
		logAdEvent(slot, "impression", null, "adsense");
	}, [
		client,
		unit,
		slot
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"aria-label": "विज्ञापन",
		className: "w-full overflow-hidden rounded-xl border border-border bg-card",
		onClick: () => logAdEvent(slot, "click", null, "adsense"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block px-3 pt-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground",
			children: "विज्ञापन"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "p-2 pt-1",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ins", {
				ref,
				className: "adsbygoogle block w-full",
				style: {
					display: "block",
					minHeight: variant === "box" ? 250 : 90
				},
				"data-ad-client": client,
				"data-ad-slot": unit,
				"data-ad-format": "auto",
				"data-full-width-responsive": "true"
			})
		})]
	});
};
/** Use intrinsic creative dimensions; placement recommendations are fallback only. */
function adAspect(width, height, fallback = "728/90") {
	return width && height && width > 0 && height > 0 ? `${width}/${height}` : fallback;
}
/** One newsroom-uploaded banner, counting its own views and clicks. */
var HouseAd = ({ ad, slot, variant }) => {
	const ref = (0, import_react.useRef)(null);
	const counted = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const el = ref.current;
		if (!el || counted.current) return;
		const io = new IntersectionObserver((entries) => {
			if (entries.some((e) => e.isIntersecting) && !counted.current) {
				counted.current = true;
				logAdEvent(slot, "impression", ad.id);
				io.disconnect();
			}
		}, { threshold: .4 });
		io.observe(el);
		return () => io.disconnect();
	}, [ad.id, slot]);
	const safeHtml = (0, import_react.useMemo)(() => ad.html ? purify_default.sanitize(ad.html, {
		ADD_TAGS: ["iframe"],
		ADD_ATTR: [
			"allowfullscreen",
			"frameborder",
			"target",
			"loading"
		],
		FORBID_TAGS: [
			"script",
			"style",
			"form",
			"object",
			"embed"
		]
	}) : "", [ad.html]);
	const body = ad.html ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "w-full [&_img]:w-full [&_img]:h-auto [&_iframe]:w-full [&_iframe]:max-w-full",
		dangerouslySetInnerHTML: { __html: safeHtml }
	}) : ad.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: ad.image_url,
		alt: ad.name,
		loading: slot === "popup" ? "eager" : "lazy",
		width: ad.image_width ?? void 0,
		height: ad.image_height ?? void 0,
		style: { aspectRatio: adAspect(ad.image_width, ad.image_height, SLOT_INFO[slot]?.aspect) },
		className: "block h-auto w-full bg-transparent"
	}) : null;
	if (!body) return null;
	const href = adHref(ad.link_url);
	const isBox = SLOT_INFO[slot]?.ratio === "box" && slot !== "popup";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
		ref,
		"aria-label": "विज्ञापन",
		className: `overflow-hidden rounded-md ${isBox ? "mx-auto w-full max-w-[336px]" : "w-full"}`,
		children: href && !ad.html ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href,
			target: "_blank",
			rel: "noopener noreferrer sponsored",
			className: "block cursor-pointer",
			onClick: () => logAdEvent(slot, "click", ad.id),
			children: body
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cursor-default",
			children: body
		})
	});
};
/** Returns a safe http(s) link for an ad, or null when none was entered. */
function adHref(url) {
	const v = url?.trim();
	if (!v) return null;
	try {
		const u = new URL(/^[a-z]+:\/\//i.test(v) ? v : `https://${v}`);
		return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
	} catch {
		return null;
	}
}
/**
* Renders whatever the newsroom placed in this advertising position, and
* falls back to Google AdSense when the space is otherwise empty.
* Nothing at all is rendered when neither is available.
*/
var AdSlot = ({ slot, variant = "wide", className = "" }) => {
	const { data: ads = [], isLoading: adsLoading } = useSlotAds(slot);
	const { data: settings = {}, isLoading: settingsLoading } = useSiteSettings();
	const [dw, dh] = demoAdSize(slot);
	const [mw, mh] = demoAdSize(slot, true);
	if (adsLoading || settingsLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `w-full ${className}`,
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto w-full rounded-sm bg-muted/60",
			style: {
				aspectRatio: SLOT_INFO[slot]?.aspect ?? "728/90",
				maxHeight: 600
			}
		})
	});
	const client = settings["adsense_client"]?.trim() ?? "";
	const unit = settings[adsenseSlotKey(slot)]?.trim() ?? "";
	const adsenseOn = settings["adsense_enabled"] === "true" && !!client && !!unit;
	if (settings[slotOffKey(slot)] === "true") return null;
	if (!ads.length) {
		if (!adsenseOn) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `w-full ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				"aria-label": "विज्ञापन",
				className: `overflow-hidden rounded-md ${variant === "box" || SLOT_INFO[slot]?.ratio === "box" ? "mx-auto w-full max-w-[336px]" : "w-full"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("picture", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
					media: "(max-width: 639px)",
					srcSet: demoAdImage(slot, true),
					width: mw,
					height: mh
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: demoAdImage(slot),
					width: dw,
					height: dh,
					alt: "विज्ञापन",
					loading: "lazy",
					className: "block h-auto w-full bg-transparent"
				})] })
			})
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `w-full ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdSenseUnit, {
				client,
				unit,
				slot,
				variant
			})
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `w-full space-y-3 ${className}`,
		children: ads.map((ad) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseAd, {
			ad,
			slot,
			variant
		}, ad.id))
	});
};
//#endregion
export { HouseAd, adHref, AdSlot as default };
