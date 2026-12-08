import { t as formatDistanceToNow } from "../_libs/date-fns.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/adminLanguage-C41suL37.js
/** Newsroom-only formatting; public Nepali formatting remains unchanged. */
var adminNumber = (value) => String(value);
var adminTimeAgo = (value) => {
	if (!value) return "—";
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? "—" : formatDistanceToNow(date, { addSuffix: true });
};
var POST_STATUS_LABEL = {
	draft: "Draft",
	review: "Pending Review",
	scheduled: "Scheduled",
	published: "Published"
};
//#endregion
export { adminNumber as n, adminTimeAgo as r, POST_STATUS_LABEL as t };
