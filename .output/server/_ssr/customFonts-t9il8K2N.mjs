import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as useSiteSettings } from "./useSettings-CJ7-iXKS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/customFonts-t9il8K2N.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var SYSTEM_FONTS = [
	{
		name: "Noto Sans Devanagari",
		stack: "'Noto Sans Devanagari', sans-serif",
		role: "Article body text",
		format: "WOFF2"
	},
	{
		name: "Mukta",
		stack: "Mukta, sans-serif",
		role: "Summaries and subtitles",
		format: "WOFF2"
	},
	{
		name: "Teko",
		stack: "Teko, sans-serif",
		role: "Headlines and navigation",
		format: "WOFF2"
	}
];
var CUSTOM_FONTS_KEY = "custom_fonts";
var FONT_EXT_FORMAT = {
	woff2: "woff2",
	woff: "woff",
	ttf: "truetype",
	otf: "opentype"
};
var FONT_FORMAT_LABEL = {
	woff2: "WOFF2",
	woff: "WOFF",
	truetype: "TTF",
	opentype: "OTF"
};
var FONT_MIME = {
	woff2: "font/woff2",
	woff: "font/woff",
	ttf: "font/ttf",
	otf: "font/otf"
};
var NAME_RE = /^[\p{L}\p{N} _-]{1,60}$/u;
function parseCustomFonts(raw) {
	try {
		const list = JSON.parse(raw || "[]");
		return Array.isArray(list) ? list.filter((f) => f && typeof f.name === "string" && /^https:\/\//.test(f.url) && NAME_RE.test(f.name)) : [];
	} catch {
		return [];
	}
}
var cleanFontName = (s) => s.replace(/[^\p{L}\p{N} _-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60);
/** Versioned, long-cache URL served by the font-file function. A new path or version always changes the URL. */
function fontFileUrl(path, version) {
	return `${{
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
	}["VITE_LOCAL_API_URL"] || "http://127.0.0.1:8000"}/media/site-assets/${path.split("/").map(encodeURIComponent).join("/")}?v=${version}`;
}
var fontStack = (name) => `'${name}', 'Noto Sans Devanagari', sans-serif`;
/** Injects @font-face rules once; browsers download a font only when text uses it and keep it in their HTTP cache. */
function applyCustomFonts(fonts) {
	if (typeof document === "undefined") return;
	let el = document.getElementById("custom-fonts");
	if (!el) {
		el = document.createElement("style");
		el.id = "custom-fonts";
		document.head.appendChild(el);
	}
	el.textContent = fonts.map((f) => `@font-face{font-family:'${f.name}';src:url("${f.url.replace(/"/g, "%22")}") format("${f.format}");font-display:swap;}`).join("\n");
}
function useCustomFonts() {
	const { data } = useSiteSettings();
	const fonts = parseCustomFonts(data?.[CUSTOM_FONTS_KEY]);
	const sig = JSON.stringify(fonts);
	(0, import_react.useEffect)(() => applyCustomFonts(fonts), [sig]);
	return fonts;
}
var CustomFontLoader = () => {
	useCustomFonts();
	return null;
};
var formatBytes = (n) => !n ? "—" : n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
//#endregion
export { SYSTEM_FONTS as a, fontStack as c, useCustomFonts as d, FONT_MIME as i, formatBytes as l, FONT_EXT_FORMAT as n, cleanFontName as o, FONT_FORMAT_LABEL as r, fontFileUrl as s, CustomFontLoader as t, parseCustomFonts as u };
