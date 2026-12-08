import { z as require_jsx_runtime } from "./_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as supabase } from "./_ssr/client-BqXUOM6H.mjs";
import { n as useQuery } from "./_libs/tanstack__react-query.mjs";
import { s as useParams$1 } from "./_ssr/router-compat-C4G70BxG.mjs";
import { an as Eye, jn as CalendarDays, nn as FileText } from "./_libs/lucide-react.mjs";
import { c as toNepaliDigits, f as useAuthorPosts, l as totalViews } from "./_ssr/useNews-PwtVzm2N.mjs";
import { t as NewsCard } from "./_ssr/NewsCard-Dpyq9JQu.mjs";
import { r as SiteLayout } from "./_ssr/SiteLayout-BFLtttxP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-C-DHzOrW.js
var import_jsx_runtime = require_jsx_runtime();
var ROLE_NP = {
	superadmin: "प्रधान सम्पादक",
	admin: "सम्पादक",
	editor: "संवाददाता"
};
var AuthorPage = () => {
	const { id } = useParams$1();
	const { data: profile, isLoading } = useQuery({
		queryKey: ["author-profile", id],
		enabled: !!id,
		queryFn: async () => {
			const { data } = await supabase.rpc("author_profile", { _id: id });
			return data?.[0] ?? null;
		}
	});
	const { data: posts = [] } = useAuthorPosts(id);
	useTitle(profile?.username);
	if (!isLoading && !profile) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "container mx-auto py-20 text-center text-muted-foreground",
		children: "लेखक भेटिएन।"
	}) });
	const views = posts.reduce((n, p) => n + totalViews(p), 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteLayout, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ok-ink-band",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto py-10 md:py-14 flex flex-col sm:flex-row sm:items-center gap-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-20 h-20 md:w-24 md:h-24 shrink-0 rounded-full bg-primary-light grid place-items-center text-3xl font-extrabold overflow-hidden ring-4 ring-primary-foreground/15",
				children: profile?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					loading: "lazy",
					decoding: "async",
					src: profile.avatar_url,
					alt: profile.username ?? "",
					className: "w-full h-full object-cover"
				}) : profile?.username?.charAt(0)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "ok-kicker !text-primary-foreground/70",
					children: "लेखक"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl md:text-4xl font-extrabold mt-1",
					children: profile?.username ?? "…"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-primary-foreground/75",
					children: ROLE_NP[profile?.role ?? ""] ?? "संवाददाता"
				}),
				profile?.bio && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 max-w-2xl text-primary-foreground/85",
					children: profile.bio
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-3 text-sm font-bold",
					children: [
						["Facebook", profile?.facebook_url],
						["X", profile?.twitter_url],
						["YouTube", profile?.youtube_url],
						["वेबसाइट", profile?.website_url]
					].filter(([, u]) => u && /^https:\/\//.test(u)).map(([n, u]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: u,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "rounded-full bg-primary-foreground/10 px-3 py-1 hover:bg-accent",
						children: n
					}, n))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap gap-4 text-sm text-primary-foreground/80",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-4 h-4" }),
								" ",
								toNepaliDigits(posts.length),
								" समाचार"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" }),
								" ",
								toNepaliDigits(views),
								" पाठक"
							]
						}),
						profile?.joined_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "w-4 h-4" }),
								" ",
								new Date(profile.joined_at).toLocaleDateString("ne-NP"),
								" देखि"
							]
						})
					]
				})
			] })]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "container mx-auto py-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "ok-section-heading",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [profile?.username, " का समाचार"] })
		}), !posts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "ok-surface p-10 text-center text-muted-foreground",
			children: "अहिलेसम्म कुनै समाचार प्रकाशित छैन।"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-x-8 lg:grid-cols-2",
			children: posts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
				post: p,
				variant: "wide"
			}, p.id))
		})]
	})] });
};
function useTitle(name) {
	if (typeof document !== "undefined" && name) document.title = `${name} — लेखक`;
}
var SplitComponent = AuthorPage;
//#endregion
export { SplitComponent as component };
