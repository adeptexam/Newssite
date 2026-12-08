import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as supabase } from "./client-BqXUOM6H.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { Cn as ChevronRight, I as Sparkles, ct as Pause, nt as Play, wn as ChevronLeft } from "../_libs/lucide-react.mjs";
import { c as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-B02hUz8C.mjs";
import { n as youtubeId } from "./editorBlocks-Cj9OgEsO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/WebStoriesSection-BaHjBToZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var slideHasMedia = (s) => !!(s.image || s.video);
/** Web stories; public readers only receive published ones (enforced by row policies). */
function useWebStories(all = false) {
	return useQuery({
		queryKey: ["web-stories", all],
		staleTime: 6e4,
		queryFn: async () => {
			let q = supabase.from("web_stories").select("*").order("sort_order").order("created_at", { ascending: false });
			if (!all) q = q.eq("status", "published");
			const { data, error } = await q;
			if (error) throw error;
			return (data ?? []).map((s) => ({
				...s,
				slides: Array.isArray(s.slides) ? s.slides : []
			}));
		}
	});
}
var SLIDE_MS = 5e3;
/** Full-screen tap-through player; shared by the homepage row and the newsroom preview. */
function WebStoryViewer({ stories, open, setOpen }) {
	const [slide, setSlide] = (0, import_react.useState)(0);
	const [paused, setPaused] = (0, import_react.useState)(false);
	const [tick, setTick] = (0, import_react.useState)(0);
	const [wasOpen, setWasOpen] = (0, import_react.useState)(false);
	if (open !== null !== wasOpen) {
		setWasOpen(open !== null);
		if (open !== null) {
			setSlide(0);
			setPaused(false);
		}
	}
	const videoRef = (0, import_react.useRef)(null);
	const activeSlide = open === null ? null : stories[open]?.slides[slide];
	const ytSlide = activeSlide?.video ? youtubeId(activeSlide.video) : null;
	const fileVideo = !!activeSlide?.video && !ytSlide;
	(0, import_react.useEffect)(() => {
		const v = videoRef.current;
		if (!v) return;
		if (paused) v.pause();
		else v.play().catch(() => {});
	}, [
		paused,
		slide,
		open
	]);
	(0, import_react.useEffect)(() => {
		if (open === null || paused || activeSlide?.video) return;
		setTick(0);
		const start = Date.now();
		const id = window.setInterval(() => {
			const p = (Date.now() - start) / SLIDE_MS;
			if (p >= 1) {
				window.clearInterval(id);
				go(1);
			} else setTick(p);
		}, 60);
		return () => window.clearInterval(id);
	}, [
		open,
		slide,
		paused,
		stories.length
	]);
	const go = (d) => {
		if (open === null) return;
		const count = stories[open]?.slides.length || 1;
		const ns = slide + d;
		if (ns >= 0 && ns < count) return setSlide(ns);
		const no = open + d;
		if (no < 0) return setSlide(0);
		if (no >= stories.length) {
			setOpen(null);
			return;
		}
		setOpen(no);
		setSlide(d > 0 ? 0 : Math.max(0, (stories[no]?.slides.length || 1) - 1));
	};
	const cur = open === null ? null : stories[open];
	const curSlide = cur ? cur.slides[slide] ?? { image: cur.cover_image ?? "" } : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: open !== null,
		onOpenChange: (o) => !o && setOpen(null),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
			className: "h-[100dvh] max-w-none gap-0 overflow-hidden rounded-none border-0 bg-foreground p-0 sm:h-[86vh] sm:max-w-[420px] sm:rounded-xl text-background [&>button:last-child]:z-30",
			children: cur && open !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative h-full w-full",
				children: [
					fileVideo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
						ref: videoRef,
						src: curSlide?.video,
						poster: curSlide?.image || void 0,
						autoPlay: true,
						playsInline: true,
						onTimeUpdate: (e) => {
							const v = e.currentTarget;
							if (v.duration) setTick(v.currentTime / v.duration);
						},
						onEnded: () => go(1),
						className: "absolute inset-0 h-full w-full bg-foreground object-cover"
					}, curSlide?.video) : ytSlide ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-x-0 top-1/2 z-20 aspect-video -translate-y-1/2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
							src: `https://www.youtube-nocookie.com/embed/${ytSlide}?autoplay=1&rel=0&playsinline=1`,
							title: cur.title,
							allow: "autoplay; encrypted-media; picture-in-picture",
							allowFullScreen: true,
							className: "h-full w-full"
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						loading: "lazy",
						decoding: "async",
						src: curSlide?.image,
						alt: cur.title,
						className: "absolute inset-0 h-full w-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pointer-events-none absolute inset-0",
						style: { background: "var(--gradient-overlay)" }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-x-3 top-3 z-20 flex gap-1",
						children: (cur.slides.length ? cur.slides : [null]).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "h-1 flex-1 overflow-hidden rounded-full bg-background/30",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block h-full bg-background",
								style: { width: i < slide ? "100%" : i === slide ? `${tick * 100}%` : "0%" }
							})
						}, i))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setPaused((p) => !p),
						"aria-label": paused ? "चलाउनुहोस्" : "रोक्नुहोस्",
						className: "absolute left-3 top-7 z-20 grid h-9 w-9 place-items-center rounded-full bg-foreground/40 text-background",
						children: paused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-4 w-4 fill-current" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "h-4 w-4 fill-current" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => go(-1),
						"aria-label": "अघिल्लो",
						className: `absolute left-0 z-10 flex w-1/3 items-center justify-start pl-2 text-background/80 ${ytSlide ? "bottom-0 top-[70%] z-30" : "inset-y-0"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-8 w-8" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => go(1),
						"aria-label": "अर्को",
						className: `absolute right-0 z-10 flex w-1/3 items-center justify-end pr-2 text-background/80 ${ytSlide ? "bottom-0 top-[70%] z-30" : "inset-y-0"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-8 w-8" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute inset-x-0 bottom-0 z-20 p-5 pb-8",
						children: [
							cur.category && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-sm bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground",
								children: cur.category
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
								className: "mt-3 text-2xl font-bold leading-snug text-background",
								children: cur.title
							}),
							curSlide?.caption && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-base leading-relaxed text-background/90",
								children: curSlide.caption
							}),
							curSlide?.link && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: curSlide.link,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "relative z-30 mt-3 inline-block rounded-sm bg-background px-3 py-1.5 text-sm font-bold text-foreground",
								children: "पूरा पढ्नुहोस्"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
								className: "mt-2 text-sm text-background/75",
								children: [
									slide + 1,
									" / ",
									cur.slides.length || 1
								]
							})
						]
					})
				]
			})
		})
	});
}
/** Homepage web stories managed in the newsroom; each slide is shown full-screen. */
var WebStoriesSection = () => {
	const { data: stories = [] } = useWebStories();
	const [open, setOpen] = (0, import_react.useState)(null);
	if (!stories.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "py-8 bg-gradient-to-b from-secondary/50 to-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center justify-between mb-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "text-2xl font-extrabold text-foreground flex items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-8 bg-accent rounded-full" }),
						"वेबस्टोरिज",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
							className: "h-5 w-5 animate-sparkle text-accent",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs bg-accent text-accent-foreground px-2 py-1 rounded-full font-bold ml-2",
							children: "NEW"
						})
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-4 overflow-x-auto pb-4 scrollbar-hide lg:grid lg:grid-cols-6 lg:overflow-visible",
				children: stories.map((story, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setOpen(index),
					"aria-label": `वेबस्टोरी हेर्नुहोस्: ${story.title}`,
					className: "story-card flex-shrink-0 w-[160px] lg:w-auto group text-left",
					style: { animationDelay: `${index * 100}ms` },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "story-progress-bar",
							children: Array.from({ length: Math.min(story.slides.length, 6) }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}, i))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							loading: "lazy",
							decoding: "async",
							src: story.cover_image ?? story.slides[0]?.image,
							alt: story.title,
							className: "absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute bottom-0 left-0 right-0 p-3 z-10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-white text-sm font-bold line-clamp-2 mb-2 leading-snug",
								children: story.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-white/80 text-xs font-medium",
									children: [story.slides.length, " स्लाइड"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-6 h-6 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3 text-white fill-white" })
								})]
							})]
						}),
						story.category && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute top-10 left-2 text-[10px] font-bold text-white/90 bg-black/40 px-2 py-0.5 rounded-sm backdrop-blur-sm z-10",
							children: story.category
						})
					]
				}, story.id))
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WebStoryViewer, {
			stories,
			open,
			setOpen
		})]
	});
};
//#endregion
export { useWebStories as i, WebStoryViewer as n, slideHasMedia as r, WebStoriesSection as t };
