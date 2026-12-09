import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { Bn as ArrowUpRight, Ut as ImageOff, gn as Clock } from "../_libs/lucide-react.mjs";
import { i as displayAuthor, s as timeAgoNp } from "./useNews-DE_Yl6cp.mjs";
import { t as StoryCategoryLabel } from "./StoryCategoryLabel-Bh4fI2o9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CategoryStory-CkL37t4a.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var category_kathmandu_jpg_asset_default = {
	version: 1,
	asset_id: "48566302-8dd1-443f-b2b9-e58b821fc080",
	project_id: "a80e1985-4a99-4cf2-b0f1-7cbf12e675fd",
	url: "/__l5e/assets-v1/48566302-8dd1-443f-b2b9-e58b821fc080/category-kathmandu.jpg",
	r2_key: "a/v1/a80e1985-4a99-4cf2-b0f1-7cbf12e675fd/48566302-8dd1-443f-b2b9-e58b821fc080/category-kathmandu.jpg",
	original_filename: "category-kathmandu.jpg",
	size: 380775,
	content_type: "image/jpeg",
	created_at: "2026-10-13T15:27:08Z"
};
var category_cricket_jpg_asset_default = {
	version: 1,
	asset_id: "9c785f6a-ca14-4f22-be67-d97e7e8b30ce",
	project_id: "a80e1985-4a99-4cf2-b0f1-7cbf12e675fd",
	url: "/__l5e/assets-v1/9c785f6a-ca14-4f22-be67-d97e7e8b30ce/category-cricket.jpg",
	r2_key: "a/v1/a80e1985-4a99-4cf2-b0f1-7cbf12e675fd/9c785f6a-ca14-4f22-be67-d97e7e8b30ce/category-cricket.jpg",
	original_filename: "category-cricket.jpg",
	size: 255044,
	content_type: "image/jpeg",
	created_at: "2026-10-13T15:27:08Z"
};
var category_mountains_jpg_asset_default = {
	version: 1,
	asset_id: "5c9697c5-61a0-43fc-bb85-a3a73f4b1048",
	project_id: "a80e1985-4a99-4cf2-b0f1-7cbf12e675fd",
	url: "/__l5e/assets-v1/5c9697c5-61a0-43fc-bb85-a3a73f4b1048/category-mountains.jpg",
	r2_key: "a/v1/a80e1985-4a99-4cf2-b0f1-7cbf12e675fd/5c9697c5-61a0-43fc-bb85-a3a73f4b1048/category-mountains.jpg",
	original_filename: "category-mountains.jpg",
	size: 202509,
	content_type: "image/jpeg",
	created_at: "2026-10-13T15:27:08Z"
};
var assetUrl = (url) => url;
var filePhotos = {
	kathmandu: {
		url: category_kathmandu_jpg_asset_default.url,
		alt: "काठमाडौं दरबार क्षेत्र — फाइल तस्बिर",
		credit: "Immanuelle · CC BY 4.0",
		source: "https://commons.wikimedia.org/wiki/File:Durbar_Square,_Kathmandu-72.jpg"
	},
	cricket: {
		url: category_cricket_jpg_asset_default.url,
		alt: "त्रिभुवन विश्वविद्यालय अन्तर्राष्ट्रिय क्रिकेट मैदान — फाइल तस्बिर",
		credit: "Janak Bhatta · CC BY-SA 4.0",
		source: "https://commons.wikimedia.org/wiki/File:Tribhuvan_University_International_Cricket_Stadium.jpg"
	},
	mountains: {
		url: category_mountains_jpg_asset_default.url,
		alt: "अन्नपूर्ण हिमशृंखला — फाइल तस्बिर",
		credit: "Bijay Chaurasia · CC BY-SA 4.0",
		source: "https://commons.wikimedia.org/wiki/File:Annapurna_Massif-IMG_5221-Pano.jpg"
	}
};
/** Preserve original editorial images; only replace random demo photos with credited Nepal file photos. */
function categoryPhotography(post) {
	if (!/picsum\.photos|placehold\.(co|it)|placeholder\.svg/.test(post.image_url ?? "")) return null;
	const topic = `${post.categories?.slug ?? ""} ${post.title}`;
	const photo = /cricket|क्रिकेट/i.test(topic) ? filePhotos.cricket : /tourism|पर्यटन|हिमाल|अन्नपूर्ण/i.test(topic) ? filePhotos.mountains : filePhotos.kathmandu;
	return {
		...photo,
		url: assetUrl(photo.url)
	};
}
/** Uses the story's actual editorial photo; never substitutes unrelated stock imagery. */
var CategoryStory = ({ post, featured = false }) => {
	const [failedImage, setFailedImage] = (0, import_react.useState)(false);
	const href = `/post/${post.slug}`;
	const filePhoto = categoryPhotography(post);
	const image = filePhoto?.url ?? post.image_url;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `group min-w-0 ${featured ? "grid gap-5 md:grid-cols-[1.35fr_1fr] md:items-center md:gap-8" : "flex flex-col overflow-hidden rounded-md border border-border/70 bg-card shadow-card transition-shadow hover:shadow-hover"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
				to: href,
				"aria-label": post.title,
				className: `relative block aspect-[16/10] overflow-hidden bg-nav-muted ${featured ? "rounded-md" : "rounded-none"}`,
				children: image && !failedImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: image,
					alt: filePhoto?.alt ?? post.title,
					loading: featured ? "eager" : "lazy",
					onError: () => setFailedImage(true),
					className: "h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex h-full items-center justify-center gap-2 text-sm text-nav-brand",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageOff, { className: "h-5 w-5" }), "तस्बिर उपलब्ध छैन"]
				})
			}), filePhoto && !failedImage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: `mt-2 text-xs leading-relaxed text-muted-foreground ${featured ? "" : "px-4 sm:px-5"}`,
				children: ["फाइल तस्बिर · ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: filePhoto.source,
					target: "_blank",
					rel: "noopener noreferrer",
					className: "underline underline-offset-2",
					children: filePhoto.credit
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: featured ? "min-w-0" : "flex flex-1 flex-col p-3.5 sm:p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-2 flex flex-wrap items-center gap-2 text-xs font-bold text-nav-brand",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryCategoryLabel, { children: post.categories?.name_np ?? "समाचार" }), featured && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "border-l border-nav-border pl-2 text-nav-ink/65",
						children: "प्रमुख समाचार"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: `font-noto font-bold text-nav-ink transition-colors group-hover:text-nav-brand ${featured ? "text-2xl leading-[1.5] sm:text-3xl" : "text-lg leading-[1.55]"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: href,
						children: post.title
					})
				}),
				post.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: `mt-3 text-body ${featured ? "line-clamp-3 text-base leading-relaxed" : "line-clamp-2 text-sm leading-relaxed"}`,
					children: post.excerpt
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground ${featured ? "mt-5" : "mt-auto pt-3 sm:pt-4"}`,
					children: [featured && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold text-nav-brand",
						children: displayAuthor(post)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5" }), timeAgoNp(post.published_at ?? post.created_at)]
					})]
				}),
				featured && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
					to: href,
					className: "mt-5 inline-flex items-center gap-2 border-b-2 border-accent pb-1 text-sm font-bold text-nav-brand",
					children: ["पूरा समाचार ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4" })]
				})
			]
		})]
	});
};
//#endregion
export { CategoryStory as t };
