import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { gn as Clock } from "../_libs/lucide-react.mjs";
import { s as timeAgoNp, t as FALLBACK_IMAGE } from "./useNews-DE_Yl6cp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/NewsCard-jJ76qvPz.js
var import_jsx_runtime = require_jsx_runtime();
var CategoryTag = ({ label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
	className: "inline-flex max-w-full items-center truncate rounded-[3px] border border-peach-foreground/15 bg-peach/70 px-2.5 py-px text-[11px] font-semibold leading-5 tracking-[0.01em] text-peach-foreground sm:text-xs",
	children: label
});
var Meta = ({ time }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
	className: "inline-flex items-center gap-1.5 text-[13px] text-muted-foreground",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }), time]
});
var NewsCard = ({ post, variant = "vertical", showCategory = true, showExcerpt = false }) => {
	const href = `/post/${post.slug}`;
	const image = post.image_url || FALLBACK_IMAGE;
	const category = post.categories?.name_np;
	const time = timeAgoNp(post.published_at ?? post.created_at);
	if (variant === "hero") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
		className: "group relative h-full min-h-[300px] overflow-hidden rounded-lg shadow-card sm:min-h-[340px] md:min-h-[420px]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
			to: href,
			className: "block h-full",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: image,
					alt: post.title,
					loading: "eager",
					className: "absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-0",
					style: { background: "var(--gradient-overlay)" }
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute bottom-0 left-0 right-0 z-10 p-4 sm:p-5 md:p-7",
					children: [
						showCategory && category && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryTag, { label: category }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-2.5 ok-hero-title text-primary-foreground line-clamp-3",
							children: post.title
						}),
						post.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2.5 hidden text-sm text-primary-foreground/80 line-clamp-2 md:block",
							children: post.excerpt
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex items-center gap-1.5 text-[13px] text-primary-foreground/80",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }), time]
						})
					]
				})
			]
		})
	});
	if (variant === "wide") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "group grid grid-cols-[112px_minmax(0,1fr)] gap-3 border-b border-border py-4 last:border-0 sm:grid-cols-[minmax(0,220px)_1fr] sm:gap-5 sm:py-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
			to: href,
			className: "block aspect-[4/3] overflow-hidden rounded-lg sm:aspect-[16/10]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: image,
				alt: post.title,
				loading: "lazy",
				className: "w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [
				showCategory && category && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryTag, { label: category }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "ok-card-title mt-1.5 text-[15px] text-nav-ink transition-colors line-clamp-3 group-hover:text-nav-brand sm:mt-2 sm:text-lg md:text-xl",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: href,
						children: post.title
					})
				}),
				post.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 hidden text-sm text-muted-foreground line-clamp-2 sm:block",
					children: post.excerpt
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2.5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meta, { time })
				})
			]
		})]
	});
	if (variant === "horizontal") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "group flex gap-3 sm:gap-3.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
			to: href,
			className: "h-[74px] w-[104px] shrink-0 overflow-hidden rounded-lg sm:h-20 sm:w-28 md:h-24 md:w-32",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: image,
				alt: post.title,
				loading: "lazy",
				className: "w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 min-w-0",
			children: [
				showCategory && category && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryTag, { label: category }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "ok-card-title mt-1 text-sm text-nav-ink transition-colors line-clamp-2 group-hover:text-nav-brand sm:mt-1.5 md:text-base md:line-clamp-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: href,
						children: post.title
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-1.5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meta, { time })
				})
			]
		})]
	});
	if (variant === "small") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "group flex gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
			to: href,
			className: "shrink-0 w-20 h-14 overflow-hidden rounded-md",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: image,
				alt: post.title,
				loading: "lazy",
				className: "w-full h-full object-cover"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "ok-card-title text-sm font-semibold text-nav-ink group-hover:text-nav-brand transition-colors line-clamp-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
					to: href,
					children: post.title
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meta, { time })
			})]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "group flex min-w-0 flex-col overflow-hidden rounded-md border border-border/70 bg-card shadow-card transition-shadow hover:shadow-hover",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
			to: href,
			className: "relative block overflow-hidden aspect-[16/10]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: image,
				alt: post.title,
				loading: "lazy",
				className: "w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
			}), showCategory && category && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute bottom-3 left-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryTag, { label: category })
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col p-3.5 sm:p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "ok-card-title text-[15px] text-nav-ink transition-colors line-clamp-3 group-hover:text-nav-brand sm:text-base",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: href,
						children: post.title
					})
				}),
				showExcerpt && post.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2.5 text-sm leading-relaxed text-muted-foreground line-clamp-2 sm:mt-3",
					children: post.excerpt
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-auto pt-3 sm:pt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meta, { time })
				})
			]
		})]
	});
};
//#endregion
export { NewsCard as t };
