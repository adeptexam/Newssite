import { a as useSiteSettings } from "./useSettings-DCYc_62u.mjs";
import { t as BRAND } from "./brand-BQ5g5CjJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useBrand-gppoHEeU.js
/** Social networks the settings page can edit, in display order. */
var SOCIAL_KEYS = [
	{
		key: "social_facebook",
		name: "Facebook"
	},
	{
		key: "social_x",
		name: "X"
	},
	{
		key: "social_youtube",
		name: "YouTube"
	},
	{
		key: "social_instagram",
		name: "Instagram"
	},
	{
		key: "social_tiktok",
		name: "TikTok"
	}
];
var DEFAULT_SOCIAL = Object.fromEntries(BRAND.socials.map((s) => [SOCIAL_KEYS.find((k) => k.name === s.name)?.key ?? s.name, s.url]));
/** Saved settings override the built-in brand; blank fields fall back to it. */
function resolveBrand(s) {
	const v = (k, d) => s[k]?.trim() ? s[k].trim() : d;
	const phone = v("brand_phone", BRAND.phone);
	const logo = v("brand_logo", BRAND.logo);
	return {
		name: v("brand_name", BRAND.name),
		fullName: v("brand_full_name", BRAND.fullName),
		description: v("brand_description", BRAND.description),
		website: v("brand_website", BRAND.website),
		phone,
		phoneHref: `tel:${phone.replace(/[^\d+]/g, "")}`,
		email: v("brand_email", ""),
		address: v("brand_address", ""),
		logo,
		footerLogo: v("brand_footer_logo", logo),
		favicon: v("brand_favicon", "/favicon.png"),
		placeholder: v("brand_placeholder", BRAND.featuredImage),
		ogImage: v("brand_og_image", BRAND.featuredImage),
		socials: SOCIAL_KEYS.filter((k) => s[k.key]?.trim() !== "-").map((k) => ({
			name: k.name,
			url: v(k.key, DEFAULT_SOCIAL[k.key] ?? "")
		})).filter((x) => x.url)
	};
}
function useBrand() {
	const { data = {} } = useSiteSettings();
	return resolveBrand(data);
}
//#endregion
export { resolveBrand as n, useBrand as r, SOCIAL_KEYS as t };
