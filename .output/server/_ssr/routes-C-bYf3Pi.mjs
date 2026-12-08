import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as supabase } from "./client-BqXUOM6H.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { Hn as ArrowRight, I as Sparkles, Un as ArrowLeft, c as VideoOff, gn as Clock, gt as MessageSquare, nt as Play } from "../_libs/lucide-react.mjs";
import { r as cn, t as Button } from "./button-WzBdf3Qo.mjs";
import { _ as usePublishedPosts, c as toNepaliDigits, i as displayAuthor, p as useCategories, s as timeAgoNp, t as FALLBACK_IMAGE, v as useRootCategoryId } from "./useNews-PwtVzm2N.mjs";
import { c as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-B02hUz8C.mjs";
import { t as StoryVideo } from "./StoryVideo-BOVbMIIR.mjs";
import { t as NewsCard } from "./NewsCard-Dpyq9JQu.mjs";
import { n as ProvinceNews, r as SiteLayout } from "./SiteLayout-BFLtttxP.mjs";
import { t as StoryCategoryLabel } from "./StoryCategoryLabel-Bh4fI2o9.mjs";
import { t as PromoSlot } from "./PromoSlot-B8wurggM.mjs";
import { t as EmptyNewsroom } from "./EmptyNewsroom-jyY8DzID.mjs";
import { a as orderGroups, o as useHomepageSections, r as SECTION_LAYOUTS, t as CategorySection } from "./CategorySection-DVgOO25I.mjs";
import { t as WebStoriesSection } from "./WebStoriesSection-BaHjBToZ.mjs";
import { t as useEmblaCarousel } from "../_libs/embla-carousel-react+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-C-bYf3Pi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Author avatar, time ago and approved comment count for a lead story. */
var LeadByline = ({ post }) => {
	const { data: author } = useQuery({
		queryKey: ["author-profile", post.author_id],
		enabled: !!post.author_id,
		staleTime: 6e4,
		queryFn: async () => {
			const { data, error } = await supabase.rpc("author_profile", { _id: post.author_id });
			if (error) throw error;
			return data?.[0] ?? null;
		}
	});
	const { data: comments = 0 } = useQuery({
		queryKey: ["comment-count", post.id],
		staleTime: 6e4,
		queryFn: async () => {
			const { count, error } = await supabase.from("post_comments").select("id", {
				count: "exact",
				head: true
			}).eq("post_id", post.id).eq("is_approved", true);
			if (error) throw error;
			return count ?? 0;
		}
	});
	const name = author?.username?.trim() || displayAuthor(post);
	const avatar = author?.avatar_url;
	const nameNode = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-2.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-nav-border bg-nav-muted text-sm font-bold text-nav-brand sm:h-10 sm:w-10",
			children: avatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: avatar,
				alt: "",
				className: "h-full w-full object-cover",
				loading: "lazy"
			}) : name.charAt(0)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-semibold text-nav-ink",
			children: name
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground sm:text-base",
		children: [
			post.author_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
				to: `/author/${post.author_id}`,
				className: "hover:opacity-80",
				children: nameNode
			}) : nameNode,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "inline-flex items-center gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4" }), timeAgoNp(post.published_at ?? post.created_at)]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
				to: `/post/${post.slug}#comments`,
				className: "inline-flex items-center gap-1.5 font-semibold text-nav-brand",
				"aria-label": "प्रतिक्रिया",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4" }), toNepaliDigits(comments)]
			})
		]
	});
};
/** Three independent full-width lead stories in latest-published order. */
var MainNewsSection = ({ posts }) => {
	if (!posts.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "mb-10 divide-y divide-nav-border",
		"aria-label": "मुख्य समाचार",
		children: posts.slice(0, 3).map((post, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "group py-7 first:pt-0 sm:py-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mx-auto max-w-5xl text-center",
				children: [
					post.categories && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: `/category/${post.categories.slug}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryCategoryLabel, { children: post.categories.name_np })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-3 font-noto text-2xl font-bold leading-[1.25] text-nav-ink group-hover:text-nav-brand sm:text-3xl lg:text-4xl",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: `/post/${post.slug}`,
							children: post.title
						})
					}),
					post.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground line-clamp-2 sm:text-lg",
						children: post.excerpt
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeadByline, { post })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
				to: `/post/${post.slug}`,
				className: "mt-5 block overflow-hidden rounded-md sm:mt-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: post.image_url || FALLBACK_IMAGE,
					alt: post.title,
					loading: i === 0 ? "eager" : "lazy",
					className: "aspect-[16/9] w-full object-cover sm:aspect-[21/9]"
				})
			})]
		}, post.id))
	});
};
var CarouselContext = import_react.createContext(null);
function useCarousel() {
	const context = import_react.useContext(CarouselContext);
	if (!context) throw new Error("useCarousel must be used within a <Carousel />");
	return context;
}
var Carousel = import_react.forwardRef(({ orientation = "horizontal", opts, setApi, plugins, className, children, ...props }, ref) => {
	const [carouselRef, api] = useEmblaCarousel({
		...opts,
		axis: orientation === "horizontal" ? "x" : "y"
	}, plugins);
	const [canScrollPrev, setCanScrollPrev] = import_react.useState(false);
	const [canScrollNext, setCanScrollNext] = import_react.useState(false);
	const onSelect = import_react.useCallback((api) => {
		if (!api) return;
		setCanScrollPrev(api.canScrollPrev());
		setCanScrollNext(api.canScrollNext());
	}, []);
	const scrollPrev = import_react.useCallback(() => {
		api?.scrollPrev();
	}, [api]);
	const scrollNext = import_react.useCallback(() => {
		api?.scrollNext();
	}, [api]);
	const handleKeyDown = import_react.useCallback((event) => {
		if (event.key === "ArrowLeft") {
			event.preventDefault();
			scrollPrev();
		} else if (event.key === "ArrowRight") {
			event.preventDefault();
			scrollNext();
		}
	}, [scrollPrev, scrollNext]);
	import_react.useEffect(() => {
		if (!api || !setApi) return;
		setApi(api);
	}, [api, setApi]);
	import_react.useEffect(() => {
		if (!api) return;
		onSelect(api);
		api.on("reInit", onSelect);
		api.on("select", onSelect);
		return () => {
			api?.off("select", onSelect);
		};
	}, [api, onSelect]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CarouselContext.Provider, {
		value: {
			carouselRef,
			api,
			opts,
			orientation: orientation || (opts?.axis === "y" ? "vertical" : "horizontal"),
			scrollPrev,
			scrollNext,
			canScrollPrev,
			canScrollNext
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref,
			onKeyDownCapture: handleKeyDown,
			className: cn("relative", className),
			role: "region",
			"aria-roledescription": "carousel",
			...props,
			children
		})
	});
});
Carousel.displayName = "Carousel";
var CarouselContent = import_react.forwardRef(({ className, ...props }, ref) => {
	const { carouselRef, orientation } = useCarousel();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: carouselRef,
		className: "overflow-hidden",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref,
			className: cn("flex", orientation === "horizontal" ? "-ml-4" : "-mt-4 flex-col", className),
			...props
		})
	});
});
CarouselContent.displayName = "CarouselContent";
var CarouselItem = import_react.forwardRef(({ className, ...props }, ref) => {
	const { orientation } = useCarousel();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref,
		role: "group",
		"aria-roledescription": "slide",
		className: cn("min-w-0 shrink-0 grow-0 basis-full", orientation === "horizontal" ? "pl-4" : "pt-4", className),
		...props
	});
});
CarouselItem.displayName = "CarouselItem";
var CarouselPrevious = import_react.forwardRef(({ className, variant = "outline", size = "icon", ...props }, ref) => {
	const { orientation, scrollPrev, canScrollPrev } = useCarousel();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		ref,
		variant,
		size,
		className: cn("absolute  h-8 w-8 rounded-full", orientation === "horizontal" ? "-left-12 top-1/2 -translate-y-1/2" : "-top-12 left-1/2 -translate-x-1/2 rotate-90", className),
		disabled: !canScrollPrev,
		onClick: scrollPrev,
		...props,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Previous slide"
		})]
	});
});
CarouselPrevious.displayName = "CarouselPrevious";
var CarouselNext = import_react.forwardRef(({ className, variant = "outline", size = "icon", ...props }, ref) => {
	const { orientation, scrollNext, canScrollNext } = useCarousel();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		ref,
		variant,
		size,
		className: cn("absolute h-8 w-8 rounded-full", orientation === "horizontal" ? "-right-12 top-1/2 -translate-y-1/2" : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90", className),
		disabled: !canScrollNext,
		onClick: scrollNext,
		...props,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Next slide"
		})]
	});
});
CarouselNext.displayName = "CarouselNext";
var LatestNewsRow = ({ posts }) => {
	if (!posts.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Carousel, {
		opts: {
			align: "start",
			slidesToScroll: "auto"
		},
		className: "mb-12",
		"aria-label": "थप ताजा समाचार",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-5 flex items-center justify-between gap-3 border-b border-nav-border pb-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "flex items-center gap-2 text-xl font-bold text-nav-ink sm:text-2xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
					className: "h-5 w-5 animate-sparkle text-accent",
					"aria-hidden": "true"
				}), "ताजा समाचार"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
						to: "/latest",
						className: "group mr-2 hidden items-center gap-1 text-sm font-semibold text-nav-brand sm:inline-flex",
						children: ["सबै हेर्नुहोस् ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CarouselPrevious, {
						"aria-label": "अघिल्ला समाचार",
						title: "अघिल्ला समाचार",
						className: "static h-11 w-11 translate-x-0 translate-y-0 rounded-md"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CarouselNext, {
						"aria-label": "अर्का समाचार",
						title: "अर्का समाचार",
						className: "static h-11 w-11 translate-x-0 translate-y-0 rounded-md"
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CarouselContent, {
			className: "-ml-5 items-stretch",
			children: posts.map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CarouselItem, {
				className: "basis-full pl-5 min-[480px]:basis-1/2 lg:basis-1/4 [&>article]:h-full",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, { post })
			}, post.id))
		})]
	});
};
/** Latest published stories with their own attached video. */
var useVideoPosts = () => useQuery({
	queryKey: ["posts", "videos"],
	queryFn: async () => {
		const { data, error } = await supabase.from("posts").select("id,title,slug,image_url,video_url,published_at,categories(name_np)").eq("status", "published").not("video_url", "is", null).neq("video_url", "").order("published_at", { ascending: false }).limit(4);
		if (error) throw error;
		return data ?? [];
	},
	staleTime: 6e4
});
var VideoNewsSection = () => {
	const { data: videos = [], isLoading } = useVideoPosts();
	const [active, setActive] = (0, import_react.useState)(null);
	const [featured, ...side] = videos;
	const ago = (v) => v.published_at ? timeAgoNp(v.published_at) : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "py-8 bg-foreground text-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center justify-between mb-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-2xl font-extrabold text-background flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-8 bg-accent rounded-full" }), "भिडियो समाचार"]
					})
				}),
				isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[21/9] animate-pulse rounded-xl bg-background/10" }),
				!isLoading && !featured && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-center gap-2 rounded-xl border border-background/15 p-10 text-center",
					role: "status",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoOff, { className: "h-9 w-9 text-background/70" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold",
							children: "भिडियो उपलब्ध छैन"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-background/60",
							children: "नयाँ भिडियो समाचार छिट्टै थपिनेछ।"
						})
					]
				}),
				featured && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: side.length ? "lg:col-span-7" : "lg:col-span-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActive(featured),
							"aria-label": `भिडियो हेर्नुहोस्: ${featured.title}`,
							className: "video-card block w-full text-left relative overflow-hidden rounded-xl group",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									loading: "lazy",
									decoding: "async",
									src: featured.image_url || FALLBACK_IMAGE,
									alt: featured.title,
									className: "w-full h-full object-cover aspect-video group-hover:scale-105 transition-transform duration-500"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent z-10" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "video-play-btn",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-7 h-7 text-white fill-white ml-1" }) })
								}),
								featured.categories?.name_np && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute top-3 left-3 bg-accent text-accent-foreground text-xs font-bold px-2.5 py-1 rounded-sm z-20",
									children: featured.categories.name_np
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute bottom-0 left-0 right-0 p-5 z-20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-white text-xl font-bold line-clamp-2 mb-3",
										children: featured.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1 text-white/70 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4" }), ago(featured)]
									})]
								})
							]
						})
					}), !!side.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lg:col-span-5 space-y-4",
						children: side.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActive(v),
							"aria-label": `भिडियो हेर्नुहोस्: ${v.title}`,
							className: "flex w-full gap-4 text-left group",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative w-40 h-24 flex-shrink-0 rounded-lg overflow-hidden",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									loading: "lazy",
									decoding: "async",
									src: v.image_url || FALLBACK_IMAGE,
									alt: v.title,
									className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute inset-0 bg-black/30 flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "w-10 h-10 rounded-full bg-accent/90 flex items-center justify-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 text-white fill-white ml-0.5" })
									})
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 py-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-background/70 text-xs font-bold",
										children: v.categories?.name_np
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-background text-sm font-semibold line-clamp-2 mt-1 group-hover:text-accent transition-colors",
										children: v.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1 text-background/50 text-xs mt-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }), ago(v)]
									})
								]
							})]
						}, v.id))
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!active,
			onOpenChange: (o) => !o && setActive(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
				className: "max-w-4xl gap-0 overflow-hidden border-0 bg-foreground p-0 text-background",
				children: active && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryVideo, {
					url: active.video_url,
					poster: active.image_url,
					title: active.title,
					autoPlay: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 sm:p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "text-lg font-bold leading-snug text-background sm:text-xl",
						children: active.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
						className: "mt-1.5 text-sm text-background/70",
						children: [
							active.categories?.name_np,
							" · ",
							ago(active),
							" · ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
								to: `/post/${active.slug}`,
								className: "underline hover:text-accent",
								onClick: () => setActive(null),
								children: "पूरा समाचार पढ्नुहोस्"
							})
						]
					})]
				})] })
			})
		})]
	});
};
/** Compact multi-column blocks: one lead story + headlines per category. */
var MoreCategoryNews = ({ groups }) => {
	if (!groups.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "container mx-auto py-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "ok-section-title text-2xl font-bold text-foreground mb-5 border-l-4 border-accent pl-3",
			children: "थप समाचार"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-4",
			children: groups.map(({ cat, items }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex flex-col",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-3 pb-2 border-b border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-bold text-primary",
							children: cat.name_np
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
							to: `/category/${cat.slug}`,
							className: "inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline",
							children: ["सबै ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3 h-3" })]
						})]
					}),
					items[0] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
						post: items[0],
						showCategory: false
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 space-y-4",
						children: items.slice(1, 4).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
							post: p,
							variant: "small",
							showCategory: false
						}, p.id))
					})
				]
			}, cat.id))
		})]
	});
};
var Index = () => {
	const { data: posts = [], isLoading, isError, refetch } = usePublishedPosts();
	const { data: categories = [] } = useCategories();
	const rootIdOf = useRootCategoryId();
	const featured = posts.slice(0, 3);
	const rest = posts.slice(3);
	const { data: sections = [] } = useHomepageSections();
	const byCategory = (0, import_react.useMemo)(() => orderGroups(categories.map((cat) => ({
		cat,
		items: posts.filter((p) => rootIdOf(p.category_id) === cat.id)
	})).filter((g) => g.items.length > 0), sections), [
		categories,
		posts,
		rootIdOf,
		sections
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteLayout, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "container mx-auto px-4 pt-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, { slot: "header" })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: `container mx-auto px-4 py-6 lg:py-8 ${isLoading ? "min-h-[100svh]" : ""}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "sr-only",
					children: "RONB Update — नेपालका ताजा समाचार"
				}),
				isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-8",
					role: "status",
					"aria-label": "समाचार लोड हुँदैछ",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto h-20 max-w-4xl rounded-md bg-muted animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[16/9] rounded-md bg-muted animate-pulse sm:aspect-[21/9]" })]
				}),
				isError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "py-12 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-4 text-nav-ink",
						children: "समाचार लोड हुन सकेन।"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => refetch(),
						children: "फेरि प्रयास गर्नुहोस्"
					})]
				}),
				!isLoading && !isError && posts.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyNewsroom, {}),
				!isLoading && !isError && posts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MainNewsSection, { posts: featured }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, {
							slot: "home_top",
							className: "my-6"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LatestNewsRow, { posts: rest }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, {
							slot: "home_feed",
							className: "my-6"
						}),
						byCategory.slice(0, 2).map(({ cat, items, title, layout, limit }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategorySection, {
							title: title || cat.name_np,
							href: `/category/${cat.slug}`,
							posts: items.slice(0, limit),
							variant: SECTION_LAYOUTS.includes(layout) ? layout : "grid",
							columns: 4
						}, cat.id))
					]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "container mx-auto px-4 py-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, { slot: "home_mid" })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProvinceNews, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WebStoriesSection, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoNewsSection, {}),
		byCategory.length > 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "container mx-auto px-4 py-8",
			children: byCategory.slice(2).map(({ cat, items, title, layout, limit }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategorySection, {
				title: title || cat.name_np,
				href: `/category/${cat.slug}`,
				posts: items.slice(0, limit),
				variant: SECTION_LAYOUTS.includes(layout) ? layout : "grid",
				columns: 4
			}, cat.id))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoreCategoryNews, { groups: byCategory }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "container mx-auto px-4 pb-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, { slot: "footer" })
		})
	] });
};
var SplitComponent = Index;
//#endregion
export { SplitComponent as component };
