import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as numberType, n as booleanType, o as objectType, r as enumType, s as stringType, t as arrayType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/appearance-CuBENiB0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var emptyMenus = () => ({
	primary: [],
	footer: []
});
var menuId = () => Math.random().toString(36).slice(2, 10);
var cleanLink = (v) => {
	if (!v || typeof v !== "object") return null;
	const o = v;
	const label = typeof o["label"] === "string" ? o["label"].trim() : "";
	const url = typeof o["url"] === "string" ? o["url"].trim() : "";
	if (!label || !url) return null;
	return {
		id: typeof o["id"] === "string" ? o["id"] : menuId(),
		label,
		url,
		...typeof o["enabled"] === "boolean" ? { enabled: o["enabled"] } : {},
		...typeof o["newTab"] === "boolean" ? { newTab: o["newTab"] } : {}
	};
};
function parseMenus(raw) {
	if (!raw) return emptyMenus();
	try {
		const data = JSON.parse(raw);
		const list = (key) => (Array.isArray(data[key]) ? data[key] : []).flatMap((v) => {
			const link = cleanLink(v);
			if (!link) return [];
			const o = v;
			const children = (Array.isArray(o["children"]) ? o["children"] : []).map(cleanLink).filter((c) => !!c);
			return [{
				...link,
				mega: o["mega"] === true,
				children
			}];
		});
		return {
			primary: list("primary"),
			footer: list("footer")
		};
	} catch {
		return emptyMenus();
	}
}
/** Only same-site paths and http(s) links are allowed, so menus can't inject script URLs. */
var isSafeMenuUrl = (url) => {
	if (/\s|[\\\u0000-\u001f]/.test(url)) return false;
	if (url.startsWith("/")) return !url.startsWith("//");
	try {
		const parsed = new URL(url);
		return ["http:", "https:"].includes(parsed.protocol) && !!parsed.hostname && !parsed.username && !parsed.password;
	} catch {
		return false;
	}
};
var isInternal = (url) => url.startsWith("/") && !url.startsWith("//");
/** Links the footer shows while no footer menu is saved; also used to pre-fill the menu editor. */
var DEFAULT_FOOTER_LINKS = [
	{
		url: "/",
		label: "होमपेज"
	},
	{
		url: "/latest",
		label: "ताजा अपडेट"
	},
	{
		url: "/about",
		label: "हाम्रोबारे"
	},
	{
		url: "/contact",
		label: "सम्पर्क"
	},
	{
		url: "/advertise",
		label: "विज्ञापन"
	},
	{
		url: "/privacy",
		label: "गोपनीयता नीति"
	},
	{
		url: "/terms",
		label: "नियम तथा सर्त"
	}
];
/** Unsaved menus handed to the newsroom design preview (same-site frame); only read on ?previewHeader/?previewFooter pages. */
var PREVIEW_MENUS_STORAGE = "ronb:preview-menus";
function usePreviewMenus(search) {
	const [raw, setRaw] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const q = new URLSearchParams(search.replace(/^\?+/, ""));
		if (!q.get("previewHeader") && !q.get("previewFooter")) {
			setRaw(null);
			return;
		}
		try {
			setRaw(window.sessionStorage.getItem(PREVIEW_MENUS_STORAGE));
		} catch {
			setRaw(null);
		}
	}, [search]);
	return raw;
}
var HEADER_LAYOUTS = [
	{
		id: "classic",
		label: "Classic Masthead",
		desc: "Large centered logo with a full-width category band below."
	},
	{
		id: "split",
		label: "Split Masthead",
		desc: "Logo on the left, date, search and account on the right."
	},
	{
		id: "compact",
		label: "Compact Bar",
		desc: "Small logo inside the navigation band — saves the most space."
	},
	{
		id: "portal",
		label: "Modern Portal",
		desc: "Logo left, wide search in the middle, date and account on the right."
	},
	{
		id: "live",
		label: "Breaking / Live",
		desc: "Dark top bar with a live badge, date and account above the menu."
	},
	{
		id: "hero",
		label: "Hero Masthead",
		desc: "Tall colour band with a large centred logo and Nepali date."
	}
];
var FOOTER_LAYOUTS = [
	{
		id: "classic",
		label: "Four Columns",
		desc: "Brand, categories, links and contact in four columns."
	},
	{
		id: "centered",
		label: "Centered Minimal",
		desc: "Centered logo, social icons and a single row of links."
	},
	{
		id: "compact",
		label: "Compact Strip",
		desc: "One slim band with logo, links and social icons."
	},
	{
		id: "newsletter",
		label: "Portal + Alerts",
		desc: "Five columns with a news-alert sign-up box."
	},
	{
		id: "brand",
		label: "Big Brand",
		desc: "Large logo, social icons and contact beside two link lists."
	},
	{
		id: "rich",
		label: "Rich Directory",
		desc: "Brand bar on top, every category in a grid, links below."
	}
];
var resolveHeaderLayout = (v) => HEADER_LAYOUTS.find((l) => l.id === v)?.id ?? "classic";
var resolveFooterLayout = (v) => FOOTER_LAYOUTS.find((l) => l.id === v)?.id ?? "classic";
/** Per-element switches shared by every header/footer design (one JSON value in site_settings). */
var LAYOUT_OPTIONS_KEY = "layout_options";
var PREVIEW_OPTIONS_STORAGE = "ronb:preview-layout-options";
var DEFAULT_LAYOUT_OPTIONS = {
	headerDate: true,
	headerSearch: true,
	headerAlerts: true,
	headerAccount: true,
	headerDashboard: true,
	footerCategories: true,
	footerLinks: true,
	footerSocial: true,
	footerContact: true,
	footerCopyright: ""
};
var HEADER_OPTION_FIELDS = [
	{
		key: "headerDate",
		label: "Nepali date",
		desc: "Today's date pill."
	},
	{
		key: "headerSearch",
		label: "Search",
		desc: "Search button and search box."
	},
	{
		key: "headerAlerts",
		label: "News alerts bell",
		desc: "Saved-search alert bell."
	},
	{
		key: "headerAccount",
		label: "Login / My account",
		desc: "Reader account button."
	},
	{
		key: "headerDashboard",
		label: "Dashboard button",
		desc: "Shown to newsroom staff only."
	}
];
var FOOTER_OPTION_FIELDS = [
	{
		key: "footerCategories",
		label: "Categories",
		desc: "Category list column."
	},
	{
		key: "footerLinks",
		label: "Footer menu links",
		desc: "Links from the footer menu."
	},
	{
		key: "footerSocial",
		label: "Social icons",
		desc: "Links from Pages → Footer details."
	},
	{
		key: "footerContact",
		label: "Contact details",
		desc: "Phone, email, address and website."
	}
];
function parseLayoutOptions(raw) {
	try {
		return {
			...DEFAULT_LAYOUT_OPTIONS,
			...raw ? JSON.parse(raw) : {}
		};
	} catch {
		return DEFAULT_LAYOUT_OPTIONS;
	}
}
var HEADER_PRESETS = [
	{
		id: "classic",
		name: "Default",
		layout: "classic"
	},
	{
		id: "transparent",
		name: "Transparent",
		layout: "split"
	},
	{
		id: "centered",
		name: "Centered Logo",
		layout: "classic"
	},
	{
		id: "minimal",
		name: "Minimal",
		layout: "compact"
	},
	{
		id: "sticky",
		name: "Sticky",
		layout: "compact"
	},
	{
		id: "announcement",
		name: "Announcement Bar",
		layout: "live"
	},
	{
		id: "two-level",
		name: "Two-Level Navigation",
		layout: "portal"
	},
	{
		id: "split",
		name: "Split Navigation",
		layout: "split"
	},
	{
		id: "corporate",
		name: "Modern Corporate",
		layout: "portal"
	},
	{
		id: "custom",
		name: "Custom",
		layout: "hero"
	},
	{
		id: "live",
		name: "Breaking / Live",
		layout: "live"
	},
	{
		id: "hero",
		name: "Hero Masthead",
		layout: "hero"
	}
];
var FOOTER_PRESETS = [
	{
		id: "classic",
		name: "Standard",
		layout: "classic"
	},
	{
		id: "multi",
		name: "Multi-Column",
		layout: "classic"
	},
	{
		id: "minimal",
		name: "Minimal",
		layout: "compact"
	},
	{
		id: "dark",
		name: "Dark Corporate",
		layout: "brand"
	},
	{
		id: "newsletter",
		name: "News Alerts",
		layout: "newsletter"
	},
	{
		id: "centered",
		name: "Centered",
		layout: "centered"
	},
	{
		id: "extended",
		name: "Extended",
		layout: "rich"
	},
	{
		id: "custom",
		name: "Custom",
		layout: "brand"
	}
];
var safeUrl = stringType().max(4096).refine((v) => !v || isSafeMenuUrl(v), "Use a safe site path or http(s) address.");
var device = objectType({
	logoWidth: numberType().min(32).max(560),
	logoHeight: numberType().min(24).max(160),
	spacing: numberType().min(0).max(64),
	alignment: enumType([
		"left",
		"center",
		"right"
	])
});
var appearanceConfigSchema = objectType({
	preset: stringType().max(40),
	menuId: stringType().max(80).default("primary"),
	mobileMenuId: stringType().max(80).default("primary"),
	logo: safeUrl.default(""),
	mobileLogo: safeUrl.default(""),
	alternateLogo: safeUrl.default(""),
	fullWidth: booleanType().default(false),
	maxWidth: numberType().min(640).max(1920).default(1280),
	sticky: booleanType().default(true),
	transparent: booleanType().default(false),
	hideOnScroll: booleanType().default(false),
	announcement: stringType().max(300).default(""),
	ctaLabel: stringType().max(80).default(""),
	ctaUrl: safeUrl.default(""),
	social: booleanType().default(false),
	tone: enumType([
		"paper",
		"brand",
		"ink"
	]).default("paper"),
	treatment: enumType([
		"solid",
		"gradient",
		"image"
	]).default("solid"),
	backgroundImage: safeUrl.default(""),
	border: booleanType().default(true),
	shadow: booleanType().default(false),
	radius: numberType().min(0).max(8).default(0),
	dropdown: enumType(["hover", "click"]).default("hover"),
	animation: enumType(["none", "fade"]).default("fade"),
	columns: numberType().int().min(1).max(5).default(4),
	description: stringType().max(1e3).default(""),
	html: stringType().max(2e4).default(""),
	customClass: enumType([
		"",
		"appearance-dense",
		"appearance-airy"
	]).default(""),
	options: objectType({
		headerDate: booleanType(),
		headerSearch: booleanType(),
		headerAlerts: booleanType(),
		headerAccount: booleanType(),
		headerDashboard: booleanType(),
		footerCategories: booleanType(),
		footerLinks: booleanType(),
		footerSocial: booleanType(),
		footerContact: booleanType(),
		footerCopyright: stringType().max(500)
	}),
	desktop: device,
	tablet: device,
	mobile: device
});
var conditionSchema = objectType({
	type: enumType([
		"global",
		"home",
		"path",
		"post",
		"posts",
		"page",
		"pages",
		"category",
		"archive",
		"search",
		"notfound"
	]),
	value: stringType().max(300).default("")
});
var ruleSchema = objectType({
	name: stringType().trim().min(1).max(120),
	conditions: arrayType(conditionSchema).min(1).max(30),
	exclusions: arrayType(conditionSchema).max(30),
	header_id: stringType().uuid().nullable(),
	footer_id: stringType().uuid().nullable(),
	priority: numberType().int().min(-1e4).max(1e4),
	active: booleanType()
}).refine((v) => !!v.header_id || !!v.footer_id, "Select a header or footer.");
var CONDITION_TYPES = [
	{
		type: "global",
		label: "Entire website"
	},
	{
		type: "home",
		label: "Homepage"
	},
	{
		type: "path",
		label: "Exact site path"
	},
	{
		type: "posts",
		label: "All news stories"
	},
	{
		type: "post",
		label: "Individual story slug"
	},
	{
		type: "pages",
		label: "All pages"
	},
	{
		type: "page",
		label: "Individual page slug"
	},
	{
		type: "category",
		label: "Category slug or ID"
	},
	{
		type: "archive",
		label: "News archives"
	},
	{
		type: "search",
		label: "Search results"
	},
	{
		type: "notfound",
		label: "404 page"
	}
];
function defaultAppearance(kind, preset = "classic") {
	return appearanceConfigSchema.parse({
		preset,
		menuId: kind === "header" ? "primary" : "footer",
		mobileMenuId: "primary",
		transparent: preset === "transparent",
		sticky: true,
		options: parseLayoutOptions(),
		desktop: {
			logoWidth: 160,
			logoHeight: 80,
			spacing: 16,
			alignment: "center"
		},
		tablet: {
			logoWidth: 120,
			logoHeight: 64,
			spacing: 12,
			alignment: "center"
		},
		mobile: {
			logoWidth: 88,
			logoHeight: 48,
			spacing: 8,
			alignment: "center"
		}
	});
}
function appearanceLayout(kind, preset) {
	return (kind === "header" ? HEADER_PRESETS : FOOTER_PRESETS).find((p) => p.id === preset)?.layout ?? "classic";
}
function contextFromPath(path) {
	if (path === "/") return {
		path,
		kind: "home"
	};
	const [, prefix, slug] = path.split("/");
	if (prefix === "post") return {
		path,
		kind: "post",
		slug
	};
	if (prefix === "category") return {
		path,
		kind: "category",
		slug,
		category: slug
	};
	if (prefix === "page") return {
		path,
		kind: "page",
		slug
	};
	if ([
		"about",
		"contact",
		"advertise",
		"privacy",
		"terms"
	].includes(prefix ?? "")) return {
		path,
		kind: "page",
		slug: prefix
	};
	if (prefix === "latest" || prefix === "author") return {
		path,
		kind: "archive"
	};
	if (prefix === "search") return {
		path,
		kind: "search"
	};
	return {
		path,
		kind: "other"
	};
}
function conditionScore(c, ctx) {
	switch (c.type) {
		case "global": return 1;
		case "path": return c.value === ctx.path ? 5 : 0;
		case "post": return ctx.kind === "post" && c.value === ctx.slug ? 5 : 0;
		case "page": return ctx.kind === "page" && c.value === ctx.slug ? 5 : 0;
		case "home": return ctx.kind === "home" ? 5 : 0;
		case "posts": return ctx.kind === "post" ? 4 : 0;
		case "pages": return ctx.kind === "page" ? 4 : 0;
		case "category": return c.value === ctx.category || ctx.categories?.includes(c.value) ? 3 : 0;
		case "archive": return ["archive", "category"].includes(ctx.kind) ? 2 : 0;
		case "search": return ctx.kind === "search" ? 4 : 0;
		case "notfound": return ctx.kind === "notfound" ? 4 : 0;
	}
}
function resolveAppearance(ctx, rules, templates) {
	const ranked = rules.filter((r) => r.active && !r.exclusions.some((c) => conditionScore(c, ctx) > 0)).map((r) => ({
		r,
		score: Math.max(0, ...r.conditions.map((c) => conditionScore(c, ctx)))
	})).filter((x) => x.score > 0).sort((a, b) => b.score - a.score || b.r.priority - a.r.priority || a.r.id.localeCompare(b.r.id));
	const slot = (kind) => ranked.flatMap(({ r }) => {
		const t = templates.find((t) => t.id === (kind === "header" ? r.header_id : r.footer_id) && t.kind === kind);
		return t ? [t] : [];
	})[0];
	return {
		header: slot("header"),
		footer: slot("footer")
	};
}
var copyrightText = (value, year, brand) => value.replaceAll("{year}", String(year)).replaceAll("{brand}", brand);
//#endregion
export { usePreviewMenus as C, ruleSchema as S, parseLayoutOptions as _, HEADER_OPTION_FIELDS as a, resolveFooterLayout as b, PREVIEW_OPTIONS_STORAGE as c, contextFromPath as d, copyrightText as f, menuId as g, isSafeMenuUrl as h, FOOTER_PRESETS as i, appearanceConfigSchema as l, isInternal as m, DEFAULT_FOOTER_LINKS as n, HEADER_PRESETS as o, defaultAppearance as p, FOOTER_OPTION_FIELDS as r, LAYOUT_OPTIONS_KEY as s, CONDITION_TYPES as t, appearanceLayout as u, parseMenus as v, resolveHeaderLayout as x, resolveAppearance as y };
