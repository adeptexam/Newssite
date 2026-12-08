import { n as STATIC_PAGE_SLUGS } from "./staticPages-C2plQRSC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pages-CC9Yw3xA.js
var PAGE_STATUSES = [
	"published",
	"pending",
	"scheduled",
	"draft",
	"trash"
];
/** Standard pages keep their short addresses; new pages live under /page/. */
var pagePath = (slug) => STATIC_PAGE_SLUGS.includes(slug) ? `/${slug}` : `/page/${slug}`;
var slugifyPage = (value) => value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
//#endregion
export { pagePath as n, slugifyPage as r, PAGE_STATUSES as t };
