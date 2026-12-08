import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-BqXUOM6H.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as BRAND } from "./brand-BQ5g5CjJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useNews-PwtVzm2N.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var NP_DIGITS = [
	"०",
	"१",
	"२",
	"३",
	"४",
	"५",
	"६",
	"७",
	"८",
	"९"
];
function toNepaliDigits(value) {
	return String(value).replace(/\d/g, (d) => NP_DIGITS[Number(d)] ?? d);
}
/** Relative time in Nepali, e.g. "२ घण्टा अगाडि" */
function timeAgoNp(iso) {
	if (!iso) return "";
	const diff = Math.max(0, Date.now() - new Date(iso).getTime());
	const mins = Math.floor(diff / 6e4);
	if (mins < 1) return "भर्खरै";
	if (mins < 60) return `${toNepaliDigits(mins)} मिनेट अगाडि`;
	const hours = Math.floor(mins / 60);
	if (hours < 24) return `${toNepaliDigits(hours)} घण्टा अगाडि`;
	const days = Math.floor(hours / 24);
	if (days < 30) return `${toNepaliDigits(days)} दिन अगाडि`;
	const months = Math.floor(days / 30);
	if (months < 12) return `${toNepaliDigits(months)} महिना अगाडि`;
	return `${toNepaliDigits(Math.floor(months / 12))} वर्ष अगाडि`;
}
function slugify(input) {
	return input.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || `post-${Date.now()}`;
}
function readingTimeNp(content) {
	const words = (content ?? "").replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
	return `${toNepaliDigits(Math.max(1, Math.round(words / 180)))} मिनेट पढाइ`;
}
/** House byline used whenever a story was not written by a signed-in user. */
var HOUSE_AUTHOR = BRAND.name;
/** Byline: the posting user's own name, otherwise the house name. */
function displayAuthor(post) {
	if (post?.author_name?.trim()) return post.author_name.trim();
	return HOUSE_AUTHOR;
}
/** Role line shown under the byline. */
function authorRole(post) {
	return post?.author_id ? "संवाददाता" : "समाचार डेस्क";
}
/** Displayed views = manual starting count + genuine reads. */
function totalViews(post) {
	return post.total_views ?? 0;
}
var FALLBACK_IMAGE = BRAND.featuredImage;
var POST_FIELDS = "id,title,slug,excerpt,image_url,category_id,author_id,author_name,status,is_featured,is_breaking,total_views,is_sample,source_name,source_url,seo_keywords,audio_url,audio_status,video_url,published_at,scheduled_at,created_at,updated_at,categories(id,name,name_np,slug,color)";
/** Full story, including the body — only for single-article reads and full-text search. */
var POST_SELECT = `content,${POST_FIELDS}`;
/** Card fields only: lists never download story bodies. */
var LIST_SELECT = POST_FIELDS;
/** Every category row, parents and children alike. */
function useAllCategories() {
	return useQuery({
		queryKey: ["categories"],
		queryFn: async () => {
			const { data, error } = await supabase.from("categories").select("*").order("sort_order", { ascending: true });
			if (error) throw error;
			return data ?? [];
		},
		staleTime: 3e5
	});
}
/** Top-level categories only — used for the main navigation. */
function useCategories() {
	const q = useAllCategories();
	const data = (0, import_react.useMemo)(() => (q.data ?? []).filter((c) => !c.parent_id), [q.data]);
	return {
		...q,
		data
	};
}
/** Top-level categories with their subcategories attached. */
function useCategoryTree() {
	const q = useAllCategories();
	const data = (0, import_react.useMemo)(() => {
		const all = q.data ?? [];
		return all.filter((c) => !c.parent_id).map((parent) => ({
			...parent,
			children: all.filter((c) => c.parent_id === parent.id).sort((a, b) => a.sort_order - b.sort_order)
		}));
	}, [q.data]);
	return {
		...q,
		data
	};
}
/** Maps any category id to its top-level ancestor id. */
function useRootCategoryId() {
	const { data: all = [] } = useAllCategories();
	return (0, import_react.useMemo)(() => {
		const byId = new Map(all.map((c) => [c.id, c]));
		return (id) => {
			if (!id) return null;
			const cat = byId.get(id);
			return cat?.parent_id ?? cat?.id ?? null;
		};
	}, [all]);
}
function usePublishedPosts(limit = 60, withContent = false) {
	return useQuery({
		queryKey: [
			"posts",
			"published",
			limit,
			withContent
		],
		staleTime: 6e4,
		queryFn: async () => {
			const { data, error } = await supabase.from("posts").select(withContent ? POST_SELECT : LIST_SELECT).eq("status", "published").order("published_at", {
				ascending: false,
				nullsFirst: false
			}).limit(limit);
			if (error) throw error;
			return data ?? [];
		}
	});
}
/** Trending = published in the last N days, ranked by total views (manual + real). */
function useTrendingPosts(days = 15, limit = 10) {
	return useQuery({
		queryKey: [
			"posts",
			"trending",
			days,
			limit
		],
		queryFn: async () => {
			const since = (/* @__PURE__ */ new Date(Date.now() - days * 24 * 60 * 60 * 1e3)).toISOString();
			const { data, error } = await supabase.from("posts").select(LIST_SELECT).eq("status", "published").gte("published_at", since).order("total_views", { ascending: false }).limit(60);
			if (error) throw error;
			return (data ?? []).sort((a, b) => totalViews(b) - totalViews(a)).slice(0, limit);
		},
		staleTime: 6e4
	});
}
function usePostsByCategory(slug) {
	return useQuery({
		enabled: !!slug,
		queryKey: [
			"posts",
			"category",
			slug
		],
		queryFn: async () => {
			const { data: cat, error: catError } = await supabase.from("categories").select("id,parent_id").eq("slug", slug).maybeSingle();
			if (catError) throw catError;
			if (!cat) return [];
			const { data: children } = await supabase.from("categories").select("id").eq("parent_id", cat.id);
			const ids = [cat.id, ...(children ?? []).map((c) => c.id)];
			const { data, error } = await supabase.from("posts").select(LIST_SELECT).eq("status", "published").in("category_id", ids).order("published_at", {
				ascending: false,
				nullsFirst: false
			});
			if (error) throw error;
			return data ?? [];
		}
	});
}
function usePost(slug) {
	return useQuery({
		enabled: !!slug,
		queryKey: ["post", slug],
		queryFn: async () => {
			const { data, error } = await supabase.from("posts").select(POST_SELECT).eq("slug", slug).eq("status", "published").maybeSingle();
			if (error) throw error;
			return data ?? null;
		}
	});
}
/** All posts including drafts — only readable by staff (RLS enforced). */
function useAdminPosts() {
	return useQuery({
		queryKey: ["admin", "posts"],
		queryFn: async () => {
			const rows = [];
			for (let offset = 0;; offset += 1e3) {
				const { data, error } = await supabase.from("posts").select(LIST_SELECT).order("updated_at", { ascending: false }).order("id").range(offset, offset + 999);
				if (error) throw error;
				rows.push(...data ?? []);
				if (!data || data.length < 1e3) break;
			}
			return rows;
		}
	});
}
/** Published posts credited to one author profile. */
function useAuthorPosts(authorId) {
	return useQuery({
		queryKey: [
			"posts",
			"author",
			authorId
		],
		enabled: !!authorId,
		queryFn: async () => {
			const { data, error } = await supabase.from("posts").select(LIST_SELECT).eq("status", "published").eq("author_id", authorId).order("published_at", {
				ascending: false,
				nullsFirst: false
			}).limit(200);
			if (error) throw error;
			return data ?? [];
		}
	});
}
//#endregion
export { usePublishedPosts as _, readingTimeNp as a, toNepaliDigits as c, useAllCategories as d, useAuthorPosts as f, usePostsByCategory as g, usePost as h, displayAuthor as i, totalViews as l, useCategoryTree as m, HOUSE_AUTHOR as n, slugify as o, useCategories as p, authorRole as r, timeAgoNp as s, FALLBACK_IMAGE as t, useAdminPosts as u, useRootCategoryId as v, useTrendingPosts as y };
