import { n as supabase } from "./_ssr/client-Bp921tmq.mjs";
import { i as useQueryClient, n as useQuery } from "./_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "./_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as NavLink, o as useNavigate$1, s as useParams$1, t as Link$1 } from "./_ssr/router-compat-C4G70BxG.mjs";
import { Fn as Bell, Hn as ArrowRight, In as BellRing } from "./_libs/lucide-react.mjs";
import { c as toNepaliDigits, d as useAllCategories, g as usePostsByCategory } from "./_ssr/useNews-DE_Yl6cp.mjs";
import { t as Button } from "./_ssr/button-WzBdf3Qo.mjs";
import { o as useAuth } from "./_ssr/useAuth-aZMc60ul.mjs";
import { n as toast } from "./_libs/sonner.mjs";
import { r as SiteLayout } from "./_ssr/SiteLayout-BcYVXOrM.mjs";
import { t as CategoryStory } from "./_ssr/CategoryStory-CkL37t4a.mjs";
import { n as RecentBox, t as PopularBox } from "./_ssr/RecentBox-DJ6G6m97.mjs";
import { t as PromoSlot } from "./_ssr/PromoSlot-DXcff20Q.mjs";
import { t as EmptyNewsroom } from "./_ssr/EmptyNewsroom-jyY8DzID.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_slug-CXGR-V8G.js
var import_jsx_runtime = require_jsx_runtime();
/** Lets a signed-in reader follow a category; sends visitors to sign up. */
var FollowCategoryButton = ({ categoryId }) => {
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const qc = useQueryClient();
	const { data: follows = [] } = useQuery({
		queryKey: ["follows", user?.id],
		enabled: !!user,
		queryFn: async () => (await supabase.from("category_follows").select("category_id,last_seen_at")).data ?? []
	});
	if (!categoryId) return null;
	const following = follows.some((f) => f.category_id === categoryId);
	const toggle = async () => {
		if (!user) return navigate("/auth");
		const { error } = following ? await supabase.from("category_follows").delete().eq("category_id", categoryId).eq("user_id", user.id) : await supabase.from("category_follows").insert({
			user_id: user.id,
			category_id: categoryId
		});
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(following ? "फलो हटाइयो" : "श्रेणी फलो गरियो — नयाँ समाचार प्रोफाइलमा देखिनेछ");
		qc.invalidateQueries({ queryKey: ["follows"] });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: toggle,
		className: following ? "cmd-chip-active inline-flex items-center gap-1.5" : "cmd-chip inline-flex items-center gap-1.5",
		children: [following ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-4 h-4" }), following ? "फलो गरिँदै" : "फलो गर्नुहोस्"]
	});
};
var CategoryPage = () => {
	const { slug } = useParams$1();
	const { data: posts = [], isLoading, isError, refetch } = usePostsByCategory(slug);
	const { data: categories = [] } = useAllCategories();
	const category = categories.find((c) => c.slug === slug);
	const parent = category?.parent_id ? categories.find((c) => c.id === category.parent_id) : null;
	const siblingsOf = parent?.id ?? category?.id;
	const subcategories = categories.filter((c) => c.parent_id && c.parent_id === siblingsOf);
	const featured = posts.find((post) => post.is_featured && post.image_url) ?? posts.find((post) => post.image_url) ?? posts[0];
	const remaining = posts.filter((post) => post.id !== featured?.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteLayout, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cmd-head",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container mx-auto px-4 py-6 md:py-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "mb-2 text-xs text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
								to: "/",
								className: "hover:text-nav-brand",
								children: "होमपेज"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mx-1.5",
								children: "/"
							}),
							parent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
								to: `/category/${parent.slug}`,
								className: "hover:text-nav-brand",
								children: parent.name_np
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mx-1.5",
								children: "/"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: category?.name_np ?? slug })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-10 w-1.5 bg-nav-accent" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-noto text-3xl font-extrabold text-nav-ink md:text-4xl",
								children: category?.name_np ?? slug
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FollowCategoryButton, { categoryId: category?.id })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1.5 text-sm text-muted-foreground",
						children: category?.description ?? category?.name
					}),
					subcategories.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
							to: `/category/${(parent ?? category)?.slug}`,
							end: true,
							className: ({ isActive }) => isActive ? "cmd-chip-active" : "cmd-chip",
							children: "सबै"
						}), subcategories.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
							to: `/category/${sub.slug}`,
							className: ({ isActive }) => isActive ? "cmd-chip-active" : "cmd-chip",
							children: sub.name_np
						}, sub.id))]
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "container mx-auto px-4 pt-5",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, { slot: "category_top" })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "container mx-auto px-4 py-7 md:py-9",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [
					isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "status",
						"aria-label": "समाचार लोड हुँदैछ",
						className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
						children: [
							0,
							1,
							2,
							3
						].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[16/10] rounded-md bg-nav-muted animate-pulse" }, i))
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
					!isLoading && !isError && posts.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyNewsroom, {
						title: "यस श्रेणीमा समाचार छैन",
						description: "यस श्रेणीका नयाँ समाचार प्रकाशित भएपछि यहाँ देखिनेछन्।"
					}),
					!isLoading && !isError && featured && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						"aria-label": "प्रमुख समाचार",
						className: "border-b border-nav-border pb-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryStory, {
							post: featured,
							featured: true
						}, featured.id)
					}),
					!isLoading && !isError && posts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 grid gap-9 lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[minmax(0,1fr)_300px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-label": "श्रेणी समाचार",
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-6 flex items-center justify-between border-b border-nav-border pb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "flex items-center gap-2 text-xl font-bold text-nav-ink",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-5 w-1 bg-nav-accent" }), "थप समाचार"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-muted-foreground",
										children: [toNepaliDigits(posts.length), " समाचार"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-1 gap-x-6 gap-y-6 min-[480px]:grid-cols-2 sm:gap-y-8",
									children: remaining.map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryStory, { post }, post.id))
								}),
								remaining.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
									to: "/latest",
									className: "inline-flex items-center gap-2 text-sm font-semibold text-nav-brand",
									children: ["नवीनतम समाचार ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
							className: "space-y-7",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopularBox, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, {
									slot: "sidebar_top",
									variant: "box"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecentBox, {})
							]
						})]
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "container mx-auto px-4 pb-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, { slot: "footer" })
		})
	] });
};
var SplitComponent = CategoryPage;
//#endregion
export { SplitComponent as component };
