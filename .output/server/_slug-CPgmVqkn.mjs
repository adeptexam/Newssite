import { r as __toESM } from "./_runtime.mjs";
import { n as supabase } from "./_ssr/client-Bp921tmq.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "./_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "./_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { s as useParams$1, t as Link$1 } from "./_ssr/router-compat-C4G70BxG.mjs";
import { C as Trash2, Hn as ArrowRight, J as Reply, Mt as ListChecks, Nn as Bookmark, Nt as Link2, Sn as ChevronUp, Un as ArrowLeft, V as Share2, an as Eye, ct as Pause, dn as CornerDownRight, et as Plus, gn as Clock, k as Tag, ln as Ellipsis, nt as Play, o as VolumeX, s as Volume2, vt as MessageCircle, w as ThumbsUp, xn as CircleAlert } from "./_libs/lucide-react.mjs";
import { t as BRAND } from "./_ssr/brand-BQ5g5CjJ.mjs";
import { _ as usePublishedPosts, a as readingTimeNp, c as toNepaliDigits, h as usePost, i as displayAuthor, l as totalViews, r as authorRole, s as timeAgoNp, t as FALLBACK_IMAGE } from "./_ssr/useNews-DE_Yl6cp.mjs";
import { t as Button } from "./_ssr/button-WzBdf3Qo.mjs";
import { o as useAuth } from "./_ssr/useAuth-aZMc60ul.mjs";
import { r as toHtml } from "./_ssr/RichTextEditor-DNKXsu1m.mjs";
import { r as SiteLayout } from "./_ssr/SiteLayout-BcYVXOrM.mjs";
import { t as useAuthorName } from "./_ssr/useAuthorName-CGHmnxQk.mjs";
import { t as StoryVideo } from "./_ssr/StoryVideo-Bt15_Ycs.mjs";
import { t as toast } from "./_ssr/use-toast-CSP3DBnY.mjs";
import { n as setCanonical, r as setJsonLd, t as newsArticleSchema } from "./_ssr/seo-Buo5aJFm.mjs";
import { t as StoryCategoryLabel } from "./_ssr/StoryCategoryLabel-Bh4fI2o9.mjs";
import { t as CategoryStory } from "./_ssr/CategoryStory-CkL37t4a.mjs";
import { t as PromoSlot } from "./_ssr/PromoSlot-DXcff20Q.mjs";
import { t as Sidebar } from "./_ssr/Sidebar-BJc-5V92.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_slug-CPgmVqkn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Adds interactivity to saved article blocks (lazy YouTube, tabs, copy, TOC, gallery). Returns cleanup. */
function enhanceArticle(root) {
	if (!root) return () => {};
	const offs = [];
	const on = (el, ev, fn) => {
		el.addEventListener(ev, fn);
		offs.push(() => el.removeEventListener(ev, fn));
	};
	root.querySelectorAll(".ok-yt").forEach((el) => {
		const id = el.getAttribute("title") ?? "";
		if (!/^[\w-]{6,}$/.test(id)) return;
		el.setAttribute("role", "button");
		el.setAttribute("aria-label", "भिडियो चलाउनुहोस्");
		on(el, "click", () => {
			el.outerHTML = `<div class="ok-embed"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" title="भिडियो" allow="autoplay; encrypted-media" allowfullscreen></iframe></div>`;
		});
	});
	const heads = Array.from(root.querySelectorAll("h2, h3, h4"));
	heads.forEach((h, i) => {
		if (!h.id) h.id = `section-${i + 1}`;
	});
	root.querySelectorAll(".ok-toc").forEach((toc) => {
		if (!heads.length) {
			toc.remove();
			return;
		}
		toc.innerHTML = `<strong>विषयसूची</strong><ol>${heads.map((h) => `<li class="lvl-${h.tagName[1]}"><a href="#${h.id}">${h.textContent ?? ""}</a></li>`).join("")}</ol>`;
	});
	root.querySelectorAll(".ok-codetabs").forEach((box) => {
		const tabs = Array.from(box.querySelectorAll(":scope > .ok-codetab"));
		if (!tabs.length) return;
		const bar = document.createElement("div");
		bar.className = "ok-codetabs-bar";
		tabs.forEach((t, i) => {
			const b = document.createElement("button");
			b.type = "button";
			b.textContent = t.getAttribute("title") || `ट्याब ${i + 1}`;
			b.onclick = () => select(i);
			bar.appendChild(b);
		});
		const select = (i) => {
			tabs.forEach((t, j) => t.hidden = i !== j);
			bar.querySelectorAll("button").forEach((b, j) => b.classList.toggle("active", i === j));
		};
		box.prepend(bar);
		select(0);
		offs.push(() => bar.remove());
	});
	root.querySelectorAll("pre").forEach((pre) => {
		const b = document.createElement("button");
		b.type = "button";
		b.className = "ok-copy";
		b.textContent = "कपी";
		b.onclick = () => {
			navigator.clipboard?.writeText(pre.innerText.replace(/कपी(गरियो)?$/, "").trim());
			b.textContent = "कपी गरियो";
			setTimeout(() => b.textContent = "कपी", 1500);
		};
		pre.appendChild(b);
		offs.push(() => b.remove());
	});
	root.querySelectorAll(".ok-showall").forEach((g) => {
		const imgs = g.querySelectorAll("img");
		if (imgs.length <= 6) return;
		g.classList.add("collapsed");
		const b = document.createElement("button");
		b.type = "button";
		b.className = "ok-showall-btn";
		b.textContent = `सबै ${imgs.length} फोटो हेर्नुहोस्`;
		b.onclick = () => {
			g.classList.remove("collapsed");
			b.remove();
		};
		g.after(b);
		offs.push(() => b.remove());
	});
	return () => offs.forEach((f) => f());
}
function useComments(postId) {
	return useQuery({
		enabled: !!postId,
		queryKey: ["comments", postId],
		queryFn: async () => {
			const { data, error } = await supabase.from("post_comments").select("id,post_id,parent_id,user_id,author_name,body,is_staff_reply,created_at").eq("post_id", postId).eq("is_approved", true).order("created_at", { ascending: false });
			if (error) throw error;
			return data ?? [];
		}
	});
}
function useAddComment(postId) {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			const { error } = await supabase.from("post_comments").insert({
				post_id: postId,
				parent_id: input.parentId ?? null,
				user_id: input.userId,
				author_name: input.authorName,
				body: input.body
			});
			if (error) throw error;
		},
		onSuccess: () => qc.invalidateQueries({ queryKey: ["comments", postId] })
	});
}
function useDeleteComment(postId) {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (id) => {
			const { error } = await supabase.from("post_comments").delete().eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => qc.invalidateQueries({ queryKey: ["comments", postId] })
	});
}
function usePostLikes(postId) {
	return useQuery({
		enabled: !!postId,
		queryKey: ["likes", postId],
		queryFn: async () => {
			const { data, error } = await supabase.from("post_reactions").select("likes").eq("post_id", postId).maybeSingle();
			if (error) throw error;
			return data?.likes ?? 0;
		}
	});
}
function useLikePost(postId) {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async () => {
			const { data, error } = await supabase.rpc("like_post", { _post_id: postId });
			if (error) throw error;
			return data;
		},
		onSuccess: (likes) => qc.setQueryData(["likes", postId], likes)
	});
}
var FacebookBrand = ({ className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
	viewBox: "0 0 24 24",
	fill: "currentColor",
	className,
	"aria-hidden": "true",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.03 4.39 11.03 10.13 11.93v-8.4H7.08v-3.53h3.05V9.39c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.69.24 2.69.24V7.9h-1.52c-1.49 0-1.96.93-1.96 1.88v2.29h3.33l-.53 3.53h-2.8V24C19.61 23.1 24 18.1 24 12.07Z" })
});
var XBrand = ({ className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
	viewBox: "0 0 24 24",
	fill: "currentColor",
	className,
	"aria-hidden": "true",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M18.9 2H22l-7.1 8.1L23.3 22h-6.6l-5.2-6.8L5.6 22H2.4l7.6-8.7L1 2h6.8l4.7 6.2L18.9 2Zm-1.1 18h1.8L7.3 3.9H5.4L17.8 20Z" })
});
var WhatsappBrand = ({ className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
	viewBox: "0 0 24 24",
	fill: "currentColor",
	className,
	"aria-hidden": "true",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12.04 0A11.95 11.95 0 0 0 1.78 18.08L.07 24l6.06-1.6A11.98 11.98 0 1 0 12.04 0Zm0 21.8a9.8 9.8 0 0 1-5-1.37l-.36-.21-3.6.95.96-3.5-.24-.37A9.77 9.77 0 1 1 12.04 21.8Zm5.38-7.33c-.3-.15-1.75-.87-2.02-.97-.28-.1-.48-.15-.68.15-.2.3-.76.97-.94 1.17-.17.2-.34.22-.64.07a8.02 8.02 0 0 1-2.38-1.47 8.91 8.91 0 0 1-1.65-2.06c-.17-.3-.02-.46.13-.61.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.62.71.23 1.36.2 1.87.12.57-.08 1.75-.72 2-1.41.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" })
});
var TelegramBrand = ({ className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
	viewBox: "0 0 24 24",
	fill: "currentColor",
	className,
	"aria-hidden": "true",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M21.94 2.08 1.53 9.95c-1.4.56-1.39 1.34-.26 1.69l5.24 1.63 2.03 6.24c.25.7.13.98.86.98.57 0 .82-.26 1.13-.56l2.73-2.65 5.68 4.2c1.05.58 1.8.28 2.06-.97l3.72-17.54c.38-1.53-.58-2.22-1.78-1.7Zm-2.18 4.03-9.8 8.84-.38 4.08-2.08-6.57 11.47-7.24c.51-.31.98-.14.79.89Z" })
});
var MessengerBrand = ({ className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
	viewBox: "0 0 24 24",
	fill: "currentColor",
	className,
	"aria-hidden": "true",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 0C5.24 0 0 4.95 0 11.64c0 3.5 1.43 6.52 3.77 8.61.2.18.31.42.32.68l.06 2.13a.96.96 0 0 0 1.35.85l2.38-1.05a.96.96 0 0 1 .64-.05c1.09.3 2.26.46 3.48.46 6.76 0 12-4.95 12-11.64S18.76 0 12 0Zm7.2 8.96-3.52 5.59a1.8 1.8 0 0 1-2.6.48l-2.8-2.1a.72.72 0 0 0-.87 0l-3.78 2.87c-.5.38-1.17-.22-.83-.76l3.52-5.59a1.8 1.8 0 0 1 2.6-.48l2.8 2.1c.26.2.61.2.87 0l3.78-2.87c.5-.38 1.17.22.83.76Z" })
});
var InstagramBrand = ({ className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
	viewBox: "0 0 24 24",
	fill: "currentColor",
	className,
	"aria-hidden": "true",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.86 5.86 0 0 0-2.13 1.38A5.86 5.86 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13a5.86 5.86 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.86 5.86 0 0 0 2.13-1.38 5.86 5.86 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.86 5.86 0 0 0-1.38-2.13A5.86 5.86 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z" })
});
var TiktokBrand = ({ className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
	viewBox: "0 0 24 24",
	fill: "currentColor",
	className,
	"aria-hidden": "true",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16.6 0h-3.95v16.27a3.4 3.4 0 1 1-3.4-3.4c.33 0 .65.05.95.14V8.98a7.4 7.4 0 1 0 6.4 7.33V8.06a9.3 9.3 0 0 0 5.4 1.72V5.83A5.4 5.4 0 0 1 16.6 0Z" })
});
var ViberBrand = ({ className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
	viewBox: "0 0 24 24",
	fill: "currentColor",
	className,
	"aria-hidden": "true",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M11.4 0C9.47.02 5.34.34 3.03 2.46 1.31 4.17.71 6.69.64 9.81.58 12.93.5 18.78 6.12 20.36v2.42s-.04.98.61 1.18c.79.24 1.24-.5 2-1.31.41-.45.98-1.1 1.41-1.6 3.87.32 6.84-.42 7.18-.53.78-.25 5.2-.82 5.92-6.67.74-6.03-.36-9.84-2.35-11.56C20.29 1.73 17.85-.04 12.4 0h-1Zm.54 1.65c4.6-.02 6.74 1.4 7.24 1.85 1.66 1.42 2.5 4.82 1.88 9.82-.59 4.84-4.13 5.15-4.78 5.36-.28.09-2.87.73-6.13.52 0 0-2.43 2.93-3.19 3.69-.12.12-.26.17-.35.14-.13-.03-.17-.19-.16-.41l.02-4c-4.76-1.32-4.48-6.28-4.43-8.88.06-2.6.55-4.73 2-6.16 1.95-1.77 5.49-1.93 7.9-1.93Zm.37 2.47a.27.27 0 0 0 0 .55 6.62 6.62 0 0 1 6.67 6.72.27.27 0 1 0 .55 0 7.17 7.17 0 0 0-7.22-7.27ZM8.23 5.2a1 1 0 0 0-.62.1c-.48.29-.94.67-1.24 1.1-.3.4-.45.82-.38 1.25.08.38.39 1.2 1.54 3.25a14.6 14.6 0 0 0 4.53 4.74c.43.27.88.52 1.33.73.86.39 1.43.47 1.75.4.33-.08.72-.37 1.02-.75.5-.6.7-1.07.42-1.38-.4-.42-1.73-1.39-2.15-1.62-.43-.24-.87-.08-1.06.17l-.37.47c-.2.25-.55.21-.55.21-2.8-.71-3.56-3.56-3.56-3.56s-.04-.34.2-.53l.5-.4c.22-.18.36-.6.13-1.03A12.5 12.5 0 0 0 8.7 5.36a.9.9 0 0 0-.47-.16Zm4.5.53a.27.27 0 0 0-.03.55 4.65 4.65 0 0 1 4.32 4.67.27.27 0 1 0 .55 0 5.2 5.2 0 0 0-4.84-5.22Zm.27 1.6a.27.27 0 0 0-.04.55c1.36.1 2.04.82 2.13 2.32a.27.27 0 1 0 .55-.03c-.1-1.74-.99-2.73-2.64-2.84Z" })
});
var ShareBar = ({ title, commentCount, postId, compact = false, vertical = false, showEngagement = false, onCommentClick }) => {
	const url = typeof window !== "undefined" ? window.location.href : "";
	const [saved, setSaved] = (0, import_react.useState)(false);
	const { data: likes = 0 } = usePostLikes(postId);
	const likePost = useLikePost(postId);
	const [liked, setLiked] = (0, import_react.useState)(false);
	const [expanded, setExpanded] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!postId) return;
		const list = JSON.parse(localStorage.getItem("ok:saved") || "[]");
		setSaved(list.includes(postId));
		setLiked(localStorage.getItem(`ok:liked:${postId}`) === "1");
	}, [postId]);
	const toggleSave = () => {
		if (!postId) return;
		const list = JSON.parse(localStorage.getItem("ok:saved") || "[]");
		const next = list.includes(postId) ? list.filter((i) => i !== postId) : [...list, postId];
		localStorage.setItem("ok:saved", JSON.stringify(next));
		setSaved(next.includes(postId));
		toast({ description: next.includes(postId) ? "समाचार सेभ गरियो" : "सेभबाट हटाइयो" });
	};
	const like = () => {
		if (liked || !postId) return;
		likePost.mutate();
		localStorage.setItem(`ok:liked:${postId}`, "1");
		setLiked(true);
	};
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(url);
			toast({ description: "लिंक कपी भयो" });
		} catch {
			toast({
				description: "लिंक कपी हुन सकेन। फेरि प्रयास गर्नुहोस्।",
				variant: "destructive"
			});
		}
	};
	const nativeShare = async () => {
		if (!navigator.share) return copy();
		try {
			await navigator.share({
				title,
				url
			});
		} catch (error) {
			if (error instanceof Error && error.name === "AbortError") return;
			toast({
				description: "सेयर हुन सकेन। लिंक कपी गरेर पठाउनुहोस्।",
				variant: "destructive"
			});
		}
	};
	const open = (href) => window.open(href, "_blank", "noopener,noreferrer,width=640,height=580");
	const isMobile = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
	const u = encodeURIComponent(url);
	const t = encodeURIComponent(title);
	/** Instagram and TikTok have no web share link: copy the link, then open the app/site. */
	const copyThenOpen = async (site, name) => {
		try {
			await navigator.clipboard.writeText(url);
		} catch {}
		toast({ description: `लिंक कपी भयो — ${name}मा पेस्ट गर्नुहोस्` });
		open(site);
	};
	const NETS = [
		{
			key: "fb",
			label: "फेसबुक",
			Icon: FacebookBrand,
			tone: "bg-[hsl(var(--brand-facebook))] hover:bg-[hsl(var(--brand-facebook))] text-primary-foreground border-transparent hover:text-primary-foreground hover:brightness-110 active:brightness-95",
			onClick: () => open(`https://www.facebook.com/sharer/sharer.php?u=${u}`)
		},
		{
			key: "ms",
			label: "मेसेन्जर",
			Icon: MessengerBrand,
			tone: "bg-[hsl(var(--brand-messenger))] hover:bg-[hsl(var(--brand-messenger))] text-primary-foreground border-transparent hover:text-primary-foreground hover:brightness-110 active:brightness-95",
			onClick: () => isMobile ? window.location.href = `fb-messenger://share/?link=${u}` : copyThenOpen("https://www.messenger.com/", "मेसेन्जर")
		},
		{
			key: "wa",
			label: "ह्वाट्सएप",
			Icon: WhatsappBrand,
			tone: "bg-[hsl(var(--brand-whatsapp))] hover:bg-[hsl(var(--brand-whatsapp))] text-primary-foreground border-transparent hover:text-primary-foreground hover:brightness-110 active:brightness-95",
			onClick: () => open(`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`)
		},
		{
			key: "vb",
			label: "भाइबर",
			Icon: ViberBrand,
			tone: "bg-[hsl(var(--brand-viber))] hover:bg-[hsl(var(--brand-viber))] text-primary-foreground border-transparent hover:text-primary-foreground hover:brightness-110 active:brightness-95",
			onClick: () => {
				window.location.href = `viber://forward?text=${encodeURIComponent(`${title} ${url}`)}`;
			}
		},
		{
			key: "x",
			label: "X",
			Icon: XBrand,
			tone: "bg-foreground text-background border-transparent hover:bg-foreground hover:text-background hover:brightness-125",
			onClick: () => open(`https://twitter.com/intent/tweet?text=${t}&url=${u}`)
		},
		{
			key: "tg",
			label: "टेलिग्राम",
			Icon: TelegramBrand,
			tone: "bg-[hsl(var(--brand-telegram))] hover:bg-[hsl(var(--brand-telegram))] text-primary-foreground border-transparent hover:text-primary-foreground hover:brightness-110 active:brightness-95",
			onClick: () => open(`https://t.me/share/url?url=${u}&text=${t}`)
		},
		{
			key: "ig",
			label: "इन्स्टाग्राम",
			Icon: InstagramBrand,
			tone: "bg-[hsl(var(--brand-instagram))] hover:bg-[hsl(var(--brand-instagram))] text-primary-foreground border-transparent hover:text-primary-foreground hover:brightness-110 active:brightness-95",
			onClick: () => copyThenOpen("https://www.instagram.com/", "इन्स्टाग्राम")
		},
		{
			key: "tt",
			label: "टिकटक",
			Icon: TiktokBrand,
			tone: "bg-foreground text-background border-transparent hover:bg-foreground hover:text-background hover:brightness-125",
			onClick: () => copyThenOpen("https://www.tiktok.com/", "टिकटक")
		}
	];
	const PRIMARY = 4;
	const visibleNets = expanded ? NETS : NETS.slice(0, PRIMARY);
	const btn = "rounded-full border border-border bg-card p-0 text-foreground shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95";
	const size = compact ? "w-9 h-9" : "w-10 h-10";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex gap-2 ${vertical ? "flex-col items-center" : "flex-wrap items-center"} ${compact ? "" : "py-3"}`,
		children: [
			vertical && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "ghost",
				className: "h-auto flex-col gap-1 px-2 py-2",
				onClick: onCommentClick,
				"aria-label": "प्रतिक्रिया हेर्नुहोस्",
				title: "प्रतिक्रिया हेर्नुहोस्",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-7 w-7 text-nav-brand" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xl font-bold",
						children: toNepaliDigits(commentCount)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: "प्रतिक्रिया"
					})
				]
			}),
			!compact && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs font-semibold text-muted-foreground",
				children: "सेयर"
			}),
			visibleNets.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				size: "icon",
				"aria-label": `${n.label}मा सेयर`,
				title: `${n.label}मा सेयर`,
				onClick: n.onClick,
				className: `${btn} ${size} ${n.tone}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(n.Icon, { className: "w-4 h-4" })
			}, n.key)),
			NETS.length > PRIMARY && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				"aria-expanded": expanded,
				onClick: () => setExpanded((v) => !v),
				"aria-label": expanded ? "कम देखाउनुहोस्" : "थप सेयर विकल्प",
				title: expanded ? "कम देखाउनुहोस्" : "थप सेयर विकल्प",
				className: `${btn} ${vertical ? size : "h-10 px-3 gap-1 text-xs font-semibold"} hover:bg-secondary`,
				children: expanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "h-4 w-4" }) : vertical ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }),
					NETS.length - PRIMARY,
					" थप"
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				size: "icon",
				"aria-label": "लिंक कपी",
				title: "लिंक कपी",
				onClick: copy,
				className: `${btn} ${size} hover:bg-secondary`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "w-4 h-4" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				size: "icon",
				"aria-label": "सेयर गर्नुहोस्",
				title: "सेयर गर्नुहोस्",
				onClick: nativeShare,
				className: `${btn} ${size} hover:bg-secondary`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-4 w-4" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				size: "icon",
				"aria-label": "सेभ गर्नुहोस्",
				onClick: toggleSave,
				className: `${btn} ${size} ${saved ? "bg-accent text-accent-foreground border-transparent" : "hover:bg-secondary"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: `w-4 h-4 ${saved ? "fill-current" : ""}` })
			}),
			showEngagement && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: compact ? "flex items-center gap-2" : "flex items-center gap-2 sm:ml-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: like,
					"aria-label": "मन पर्‍यो",
					className: `inline-flex items-center gap-1.5 h-10 px-3 rounded-full border border-border bg-card text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-md ${liked ? "bg-accent text-accent-foreground border-transparent" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { className: `w-4 h-4 ${liked ? "fill-current" : ""}` }), toNepaliDigits(likes)]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: onCommentClick,
					"aria-label": "प्रतिक्रिया हेर्नुहोस्",
					className: "inline-flex items-center gap-1.5 h-10 px-3 rounded-full border border-border bg-card text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4 h-4" }), toNepaliDigits(commentCount)]
				})]
			})
		]
	});
};
/** Pulls up to 3 short takeaways from the article HTML / summary. */
function buildKeyPoints(html, excerpt) {
	const points = [];
	const seen = /* @__PURE__ */ new Set();
	const push = (value) => {
		const text = value.replace(/\s+/g, " ").trim();
		const key = text.toLowerCase().replace(/[।.!?]$/, "");
		if (!text || seen.has(key) || points.length >= 3) return;
		seen.add(key);
		points.push(text);
	};
	const raw = html ?? "";
	Array.from(raw.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)).forEach((m) => push((m[1] ?? "").replace(/<[^>]*>/g, " ")));
	if (points.length < 3) {
		const text = raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
		`${excerpt ?? ""} ${text}`.trim().split(/(?<=[।.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 25).forEach(push);
	}
	return points.slice(0, 3);
}
var KeyPoints = ({ points }) => {
	if (!points.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "border-y border-nav-border bg-secondary/50 px-4 py-5 sm:px-6 sm:py-6",
		"aria-label": "समाचारको सार",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "flex items-center gap-3 border-b border-nav-border pb-4 text-lg font-bold text-nav-ink sm:text-xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, { className: "h-5 w-5 text-nav-brand" }), " समाचारको सार"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-5 space-y-4",
			children: points.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "ok-reader-text flex gap-3 leading-[1.8] text-foreground/90",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-[0.75em] shrink-0 w-1.5 h-1.5 rounded-full bg-accent" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p })]
			}, i))
		})]
	});
};
var CommentsSection = (0, import_react.forwardRef)(({ postId }, ref) => {
	const { user, isStaff } = useAuth();
	const { data: all = [] } = useComments(postId);
	const add = useAddComment(postId);
	const del = useDeleteComment(postId);
	const [body, setBody] = (0, import_react.useState)("");
	const [replyTo, setReplyTo] = (0, import_react.useState)(null);
	const [replyBody, setReplyBody] = (0, import_react.useState)("");
	const comments = (0, import_react.useMemo)(() => all.filter((c) => !c.parent_id), [all]);
	const repliesOf = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		all.forEach((c) => {
			if (!c.parent_id) return;
			map.set(c.parent_id, [...map.get(c.parent_id) ?? [], c]);
		});
		return map;
	}, [all]);
	const authorName = user?.user_metadata?.["full_name"] || user?.email?.split("@")[0] || "पाठक";
	const submit = async (e) => {
		e.preventDefault();
		if (!user || !body.trim()) return;
		try {
			await add.mutateAsync({
				body: body.trim(),
				authorName,
				userId: user.id
			});
			setBody("");
			toast({ description: "प्रतिक्रिया पठाइयो — सम्पादकको स्वीकृतिपछि देखिनेछ" });
		} catch {
			toast({
				description: "प्रतिक्रिया पठाउन सकिएन",
				variant: "destructive"
			});
		}
	};
	const sendReply = async (parentId) => {
		if (!user || !replyBody.trim()) return;
		try {
			await add.mutateAsync({
				body: replyBody.trim(),
				authorName,
				userId: user.id,
				parentId
			});
			setReplyBody("");
			setReplyTo(null);
			toast({ description: "जवाफ पठाइयो" });
		} catch {
			toast({
				description: "जवाफ पठाउन सकिएन",
				variant: "destructive"
			});
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		ref,
		id: "comments",
		className: "mt-12 scroll-mt-28",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ok-section-heading",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-5 h-5 text-accent" }),
					"प्रतिक्रिया (",
					toNepaliDigits(comments.length),
					")"
				] })
			}),
			user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "ok-surface p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: body,
					onChange: (e) => setBody(e.target.value),
					rows: 3,
					maxLength: 1e3,
					placeholder: "यस समाचारबारे तपाईंको विचार लेख्नुहोस्…",
					className: "w-full resize-y rounded-lg border border-input bg-background p-3 text-sm outline-hidden focus:ring-2 focus:ring-ring"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground",
						children: [
							toNepaliDigits(body.length),
							"/",
							toNepaliDigits(1e3)
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: !body.trim() || add.isPending,
						className: "ok-btn ok-btn-accent text-sm disabled:opacity-50",
						children: "प्रतिक्रिया पठाउनुहोस्"
					})]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ok-surface p-5 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "प्रतिक्रिया लेख्न लगइन गर्नुहोस्।"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
					to: "/auth",
					className: "ok-btn ok-btn-primary text-sm mt-3",
					children: "लगइन गर्नुहोस्"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-5 space-y-3",
				children: [comments.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "ok-surface p-4 flex gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-9 h-9 shrink-0 rounded-full bg-secondary grid place-items-center text-sm font-extrabold text-foreground",
						children: c.author_name.charAt(0)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-bold text-foreground",
										children: c.author_name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-muted-foreground",
										children: timeAgoNp(c.created_at)
									}),
									(isStaff || c.user_id === user?.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => del.mutate(c.id),
										"aria-label": "प्रतिक्रिया हटाउनुहोस्",
										className: "ml-auto text-muted-foreground hover:text-destructive transition-colors",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm leading-relaxed text-foreground/90 whitespace-pre-line",
								children: c.body
							}),
							user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => {
									setReplyTo(replyTo === c.id ? null : c.id);
									setReplyBody("");
								},
								className: "mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-accent",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reply, { className: "w-3 h-3" }), " जवाफ"]
							}),
							(repliesOf.get(c.id) ?? []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 rounded-lg border border-border bg-secondary/40 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CornerDownRight, { className: "w-3.5 h-3.5 text-accent" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-bold text-foreground",
											children: r.author_name
										}),
										r.is_staff_reply && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-sm bg-accent/10 px-1.5 py-0.5 text-[10px] font-semibold text-accent",
											children: "सम्पादक"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-muted-foreground",
											children: timeAgoNp(r.created_at)
										}),
										(isStaff || r.user_id === user?.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => del.mutate(r.id),
											"aria-label": "जवाफ हटाउनुहोस्",
											className: "ml-auto text-muted-foreground hover:text-destructive transition-colors",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm leading-relaxed text-foreground/90 whitespace-pre-line",
									children: r.body
								})]
							}, r.id)),
							replyTo === c.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: replyBody,
									onChange: (e) => setReplyBody(e.target.value),
									rows: 2,
									maxLength: 1e3,
									placeholder: "जवाफ लेख्नुहोस्…",
									className: "w-full resize-y rounded-lg border border-input bg-background p-3 text-sm outline-hidden focus:ring-2 focus:ring-ring"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 flex justify-end gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setReplyTo(null),
										className: "px-3 py-1.5 rounded-lg border border-border text-xs font-bold text-muted-foreground",
										children: "रद्द"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => sendReply(c.id),
										disabled: !replyBody.trim() || add.isPending,
										className: "px-3 py-1.5 rounded-lg bg-accent text-accent-foreground text-xs font-bold disabled:opacity-50",
										children: "पठाउनुहोस्"
									})]
								})]
							})
						]
					})]
				}, c.id)), !comments.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm text-muted-foreground py-4 text-center",
					children: "पहिलो प्रतिक्रिया तपाईंकै होस्।"
				})]
			})
		]
	});
});
CommentsSection.displayName = "CommentsSection";
var AuthorCard = ({ name, role = "समाचार डेस्क", authorId, avatarUrl }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	className: "ok-surface mt-8 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "w-14 h-14 shrink-0 overflow-hidden rounded-full grid place-items-center text-lg font-extrabold ok-ink-band",
			children: avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: avatarUrl,
				alt: name,
				className: "h-full w-full object-cover",
				loading: "lazy"
			}) : name.trim().charAt(0)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-extrabold text-foreground",
					children: name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground mt-0.5",
					children: [
						role,
						" · ",
						BRAND.name
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mt-1.5 leading-relaxed",
					children: "राजनीति, समाज र अन्तर्राष्ट्रिय मामिलामा रिपोर्टिङ गर्दै आउनुभएको छ।"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
			to: authorId ? `/author/${authorId}` : `/search?q=${encodeURIComponent(name)}`,
			className: "ok-btn ok-btn-accent text-sm whitespace-nowrap self-start sm:self-auto",
			children: ["लेखकका सबै समाचार ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
		})
	]
});
var ReadingProgress = () => {
	const [pct, setPct] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const onScroll = () => {
			const h = document.documentElement.scrollHeight - window.innerHeight;
			setPct(h > 0 ? Math.min(100, window.scrollY / h * 100) : 0);
		};
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed top-0 left-0 right-0 h-1 z-50 bg-transparent",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-full bg-accent transition-[width] duration-150",
			style: { width: `${pct}%` }
		})
	});
};
var FEELINGS = [
	{
		key: "happy",
		label: "खुसी",
		emoji: "😀",
		tone: "bg-[hsl(48_96%_60%)]"
	},
	{
		key: "sad",
		label: "दुःखी",
		emoji: "😢",
		tone: "bg-[hsl(48_96%_60%)]"
	},
	{
		key: "surprised",
		label: "अचम्मित",
		emoji: "😮",
		tone: "bg-[hsl(48_96%_60%)]"
	},
	{
		key: "excited",
		label: "उत्साहित",
		emoji: "😆",
		tone: "bg-[hsl(48_96%_60%)]"
	},
	{
		key: "angry",
		label: "आक्रोशित",
		emoji: "😡",
		tone: "bg-[hsl(0_75%_62%)]"
	}
];
function usePostFeelings(postId) {
	return useQuery({
		enabled: !!postId,
		queryKey: ["feelings", postId],
		queryFn: async () => {
			const { data, error } = await supabase.from("post_feelings").select("feeling,count").eq("post_id", postId);
			if (error) throw error;
			const map = {};
			(data ?? []).forEach((r) => {
				map[r.feeling] = r.count;
			});
			return map;
		}
	});
}
function useReactToPost(postId) {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (feeling) => {
			const { error } = await supabase.rpc("react_to_post", {
				_post_id: postId,
				_feeling: feeling
			});
			if (error) throw error;
		},
		onSuccess: () => qc.invalidateQueries({ queryKey: ["feelings", postId] })
	});
}
/**
* Flat Facebook-style reaction faces, drawn as inline SVG so they render
* identically on every device (no system emoji fonts involved).
*/
var FACE = "#FBD35B";
var FACE_DARK = "#F4B740";
var INK = "#5B4B22";
var RED = "#F4505F";
var RED_DARK = "#D93B4C";
var WHITE = "#FFFFFF";
var TONGUE = "#E0574B";
var HAND = "#F9CE6F";
var Wrap = ({ children, className }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
	viewBox: "0 0 64 64",
	className,
	role: "presentation",
	focusable: "false",
	children
});
var Happy = ({ className }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Wrap, {
	className,
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "32",
			cy: "32",
			r: "30",
			fill: FACE
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "22",
			cy: "25",
			r: "3.6",
			fill: INK
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "42",
			cy: "25",
			r: "3.6",
			fill: INK
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M17 36c0 8.5 6.8 14 15 14s15-5.5 15-14z",
			fill: INK
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M22.5 46.5c2.7-1.9 6-2.9 9.5-2.9s6.8 1 9.5 2.9A14.7 14.7 0 0 1 32 50c-3.7 0-7-1.3-9.5-3.5z",
			fill: WHITE
		})
	]
});
var Sad = ({ className }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Wrap, {
	className,
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "32",
			cy: "32",
			r: "30",
			fill: FACE
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "22",
			cy: "26",
			r: "3.6",
			fill: INK
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "42",
			cy: "26",
			r: "3.6",
			fill: INK
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M22 45c2.8-3.6 6.2-5.4 10-5.4s7.2 1.8 10 5.4",
			fill: "none",
			stroke: INK,
			strokeWidth: "3.4",
			strokeLinecap: "round"
		})
	]
});
var Surprised = ({ className }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Wrap, {
	className,
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "32",
			cy: "32",
			r: "30",
			fill: FACE
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M14 20c3.4-2.6 7.6-3 11.4-1.4",
			fill: "none",
			stroke: INK,
			strokeWidth: "3",
			strokeLinecap: "round"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M38.5 17.5c3.8-1.4 8-0.8 11.3 1.9",
			fill: "none",
			stroke: INK,
			strokeWidth: "3",
			strokeLinecap: "round"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "22",
			cy: "28",
			r: "3.4",
			fill: INK
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "43",
			cy: "28",
			r: "3.4",
			fill: INK
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 42c4.5-1.6 9.5-1.6 14 0",
			fill: "none",
			stroke: INK,
			strokeWidth: "3.2",
			strokeLinecap: "round"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M31 47c-3.5 0-6 2-6 5.5 0 4 3 7 7.5 7 4 0 6.5-2.2 6.5-5 0-2.6-2-4-4.5-4.6-2-.5-3.5-1.2-3.5-2.9z",
			fill: HAND,
			stroke: FACE_DARK,
			strokeWidth: "1.4"
		})
	]
});
var Excited = ({ className }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Wrap, {
	className,
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "32",
			cy: "32",
			r: "30",
			fill: FACE
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M15 21l9 5-9 5",
			fill: "none",
			stroke: INK,
			strokeWidth: "3.4",
			strokeLinecap: "round",
			strokeLinejoin: "round"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M49 21l-9 5 9 5",
			fill: "none",
			stroke: INK,
			strokeWidth: "3.4",
			strokeLinecap: "round",
			strokeLinejoin: "round"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M18 38h28c0 8-6.3 13-14 13s-14-5-14-13z",
			fill: INK
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M30 51.5c-2.5 0-4.5 2-4.5 4.5h9c0-2.5-2-4.5-4.5-4.5z",
			fill: TONGUE
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M25 47c2 3 5 5 8.5 5 2.4 0 4.7-.9 6.5-2.4A16 16 0 0 1 32 51c-2.5 0-4.9-.6-7-1.6z",
			fill: WHITE,
			opacity: "0.001"
		})
	]
});
var Angry = ({ className }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Wrap, {
	className,
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "32",
			cy: "32",
			r: "30",
			fill: RED
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M44 8l3.2 3.2M50.4 8l-3.2 3.2",
			stroke: WHITE,
			strokeWidth: "2.6",
			strokeLinecap: "round"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M13 24l12 5",
			fill: "none",
			stroke: RED_DARK,
			strokeWidth: "3.6",
			strokeLinecap: "round"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M51 24l-12 5",
			fill: "none",
			stroke: RED_DARK,
			strokeWidth: "3.6",
			strokeLinecap: "round"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "22",
			cy: "33",
			r: "3.4",
			fill: RED_DARK
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "42",
			cy: "33",
			r: "3.4",
			fill: RED_DARK
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "20",
			y: "42",
			width: "24",
			height: "7",
			rx: "3.5",
			fill: WHITE
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M28 42v7M36 42v7",
			stroke: RED_DARK,
			strokeWidth: "1.6"
		})
	]
});
var REACTION_FACES = {
	happy: Happy,
	sad: Sad,
	surprised: Surprised,
	excited: Excited,
	angry: Angry
};
var ReactionBar = ({ postId }) => {
	const { data: counts = {} } = usePostFeelings(postId);
	const react = useReactToPost(postId);
	const [mine, setMine] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const saved = localStorage.getItem(`ok:feeling:${postId}`);
		setMine(saved);
	}, [postId]);
	const total = FEELINGS.reduce((sum, f) => sum + (counts[f.key] ?? 0), 0);
	const pick = (key) => {
		if (mine) return;
		react.mutate(key);
		localStorage.setItem(`ok:feeling:${postId}`, key);
		setMine(key);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-10 rounded-lg border border-border bg-surface p-4 sm:p-7",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-center text-base sm:text-lg font-extrabold text-foreground",
				children: "यो खबर पढेर तपाईंलाई कस्तो महसुस भयो ?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 grid grid-cols-5 gap-1 sm:gap-4",
				children: FEELINGS.map((f) => {
					const count = counts[f.key] ?? 0;
					const pct = total ? Math.round(count / total * 100) : 0;
					const active = mine === f.key;
					const Face = REACTION_FACES[f.key];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => pick(f.key),
						disabled: !!mine,
						"aria-label": f.label,
						"aria-pressed": active,
						className: "group flex min-w-0 flex-col items-center gap-1.5 disabled:cursor-default sm:gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-sm px-1.5 py-0.5 text-[10px] font-bold bg-primary text-primary-foreground sm:px-2.5 sm:text-xs",
								children: [toNepaliDigits(pct), "%"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, { className: `h-9 w-9 transition-transform sm:h-14 sm:w-14 ${mine ? "" : "group-hover:scale-110"} ${active ? "scale-110" : ""}` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-[12px] sm:text-sm font-semibold text-center leading-tight ${f.key === "angry" ? "text-breaking" : "text-foreground"}`,
								children: f.label
							})
						]
					}, f.key);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-center text-[11px] text-muted-foreground",
				children: mine ? `तपाईंको प्रतिक्रियाका लागि धन्यवाद · कुल ${toNepaliDigits(total)} प्रतिक्रिया` : "इमोजीमा क्लिक गरेर आफ्नो प्रतिक्रिया दिनुहोस्"
			})
		]
	});
};
/** Reader text-size steps for article pages, in pixels: 18px up to 36px for older readers. */
var FONT_SIZES_PX = [
	18,
	20,
	22,
	24,
	26,
	28,
	30,
	32,
	34,
	36
];
var BASE_PX = FONT_SIZES_PX[1];
/** Headlines grow at 40% of the body rate so long Nepali titles never take over the screen. */
var TITLE_FOLLOW = .4;
var clampFontLevel = (level) => Math.min(FONT_SIZES_PX.length - 1, Math.max(0, Math.round(Number.isFinite(level) ? level : 1)));
/** Body text size in px for a level. */
var bodyPx = (level) => FONT_SIZES_PX[clampFontLevel(level)] ?? BASE_PX;
/** Body size relative to the default step. */
var bodyScale = (level) => Math.round(bodyPx(level) / BASE_PX * 1e3) / 1e3;
var titleScale = (level) => {
	const s = 1 + (bodyScale(level) - 1) * TITLE_FOLLOW;
	return Math.round(s * 1e3) / 1e3;
};
var fmt = (s) => {
	if (!Number.isFinite(s)) return "००:००";
	const m = Math.floor(s / 60);
	const sec = Math.floor(s % 60);
	return toNepaliDigits(`${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`);
};
var SPEEDS = [
	1,
	1.25,
	1.5,
	.75
];
/** Article tools: listen to the story and change text size (sharing/saving live in ShareBar). */
var ArticleToolbar = ({ title, postId, audioUrl, audioStatus, fontLevel, onFontLevel }) => {
	const audio = (0, import_react.useRef)(null);
	const [playing, setPlaying] = (0, import_react.useState)(false);
	const [time, setTime] = (0, import_react.useState)(0);
	const [duration, setDuration] = (0, import_react.useState)(0);
	const [muted, setMuted] = (0, import_react.useState)(false);
	const [speed, setSpeed] = (0, import_react.useState)(0);
	const toggle = () => {
		const a = audio.current;
		if (!a) return;
		if (a.paused) a.play();
		else a.pause();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3 sm:flex-nowrap sm:gap-4 sm:p-4",
		children: [audioUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 flex-1 basis-full items-center gap-3 rounded-md bg-secondary px-3 py-2 sm:basis-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
					ref: audio,
					src: audioUrl,
					preload: "metadata",
					onPlay: () => setPlaying(true),
					onPause: () => setPlaying(false),
					onEnded: () => setPlaying(false),
					onTimeUpdate: (e) => setTime(e.currentTarget.currentTime),
					onLoadedMetadata: (e) => setDuration(e.currentTarget.duration)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: toggle,
					"aria-label": playing ? "रोक्नुहोस्" : "समाचार सुन्नुहोस्",
					className: "grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-foreground text-foreground hover:border-accent hover:text-accent",
					children: playing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "h-4 w-4 fill-current" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "ml-0.5 h-4 w-4 fill-current" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "range",
					min: 0,
					max: duration || 0,
					step: .1,
					value: time,
					onChange: (e) => {
						if (audio.current) audio.current.currentTime = Number(e.target.value);
					},
					"aria-label": "अडियो प्रगति",
					className: "h-1.5 min-w-0 flex-1 cursor-pointer accent-[hsl(var(--accent))]"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "shrink-0 text-xs tabular-nums text-muted-foreground",
					children: [
						fmt(time),
						" / ",
						fmt(duration)
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						const n = (speed + 1) % SPEEDS.length;
						setSpeed(n);
						if (audio.current) audio.current.playbackRate = SPEEDS[n] ?? 1;
					},
					"aria-label": "सुन्ने गति",
					className: "shrink-0 rounded-sm px-1.5 py-1 text-xs font-semibold text-foreground hover:bg-card",
					children: [SPEEDS[speed], "x"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						if (audio.current) audio.current.muted = !muted;
						setMuted(!muted);
					},
					"aria-label": muted ? "आवाज खोल्नुहोस्" : "आवाज बन्द गर्नुहोस्",
					className: "shrink-0 text-foreground hover:text-accent",
					children: muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "h-5 w-5" })
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "min-w-0 flex-1 basis-full text-sm text-muted-foreground sm:basis-auto",
			children: audioStatus === "processing" ? "यो समाचारको अडियो तयार हुँदैछ…" : "यो समाचारको अडियो उपलब्ध छैन।"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "ml-auto flex items-center gap-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex overflow-hidden rounded-md bg-secondary",
				role: "group",
				"aria-label": "अक्षरको आकार",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onFontLevel(fontLevel - 1),
						disabled: fontLevel <= 0,
						"aria-label": "अक्षर सानो",
						className: "h-11 px-3 text-sm font-semibold text-foreground hover:bg-accent-soft hover:text-accent disabled:opacity-40",
						children: "अ-"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "grid min-w-[3.25rem] place-items-center border-l border-border px-2 text-sm font-semibold tabular-nums text-foreground",
						"aria-live": "polite",
						title: "अक्षरको आकार",
						children: [toNepaliDigits(String(bodyPx(fontLevel))), "px"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onFontLevel(fontLevel + 1),
						disabled: fontLevel >= FONT_SIZES_PX.length - 1,
						"aria-label": "अक्षर ठूलो",
						className: "h-11 border-l border-border px-3 text-lg font-semibold text-foreground hover:bg-accent-soft hover:text-accent disabled:opacity-40",
						children: "अ+"
					})
				]
			})
		})]
	});
};
var SESSION_KEY = "ok_reader_session";
var ORDER = [
	"intro",
	"body",
	"reactions",
	"related",
	"comments",
	"end"
];
function sessionId() {
	let id = localStorage.getItem(SESSION_KEY);
	if (!id || id.length < 8) {
		id = `s_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
		localStorage.setItem(SESSION_KEY, id);
	}
	return id;
}
/**
* Measures how long a reader stays on an article, how far they scroll and which
* sections they reach. Sections are marked in the DOM with `data-read-section`.
*/
function useReadTracking(postId, articleRef) {
	const seconds = (0, import_react.useRef)(0);
	const depth = (0, import_react.useRef)(0);
	const section = (0, import_react.useRef)("intro");
	const sent = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		if (!postId) return;
		seconds.current = 0;
		depth.current = 0;
		section.current = "intro";
		sent.current = 0;
		const session = sessionId();
		const flush = (force = false) => {
			if (!force && seconds.current - sent.current < 15) return;
			sent.current = seconds.current;
			supabase.rpc("record_post_read", {
				_post_id: postId,
				_session_id: session,
				_seconds: Math.round(seconds.current),
				_scroll_depth: Math.round(depth.current),
				_section: section.current
			}).then(() => void 0);
		};
		const tick = window.setInterval(() => {
			if (document.visibilityState !== "visible") return;
			seconds.current += 1;
			flush();
		}, 1e3);
		const onScroll = () => {
			const el = articleRef?.current;
			const total = el ? el.scrollHeight : document.body.scrollHeight - window.innerHeight;
			const top = el ? window.scrollY - el.offsetTop + window.innerHeight : window.scrollY + window.innerHeight;
			const pct = total > 0 ? Math.min(100, Math.max(0, top / total * 100)) : 0;
			if (pct > depth.current) depth.current = pct;
			if (depth.current >= 99) section.current = "end";
		};
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				const name = entry.target.dataset["readSection"];
				if (!name) continue;
				if (ORDER.indexOf(name) > ORDER.indexOf(section.current)) section.current = name;
			}
		}, { threshold: .25 });
		document.querySelectorAll("[data-read-section]").forEach((el) => observer.observe(el));
		const onHide = () => {
			if (document.visibilityState === "hidden") flush(true);
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		document.addEventListener("visibilitychange", onHide);
		onScroll();
		return () => {
			window.clearInterval(tick);
			window.removeEventListener("scroll", onScroll);
			document.removeEventListener("visibilitychange", onHide);
			observer.disconnect();
			if (seconds.current > 2) flush(true);
		};
	}, [postId, articleRef]);
}
/** Public "सच्याइएको" notice listing editorial corrections on a story. */
var CorrectionsNotice = ({ postId }) => {
	const { data = [] } = useQuery({
		queryKey: ["corrections", postId],
		staleTime: 3e5,
		queryFn: async () => {
			const { data, error } = await supabase.from("post_corrections").select("id,correction_text,applied_at").eq("post_id", postId).order("applied_at", { ascending: false });
			if (error) throw error;
			return data ?? [];
		}
	});
	if (!data.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "mt-5 rounded-md border border-border bg-secondary/60 p-4 text-sm",
		"aria-label": "सच्याइएको",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "flex items-center gap-2 font-bold text-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4 text-primary" }), " सच्याइएको"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 space-y-2",
			children: data.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "leading-relaxed text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-semibold text-foreground",
						children: [timeAgoNp(c.applied_at), ":"]
					}),
					" ",
					c.correction_text
				]
			}, c.id))
		})]
	});
};
var PostPage = () => {
	const { slug } = useParams$1();
	const { data: post, isLoading } = usePost(slug);
	const { data: allPosts = [] } = usePublishedPosts();
	const [fontLevel, setFontLevelState] = (0, import_react.useState)(1);
	(0, import_react.useEffect)(() => {
		setFontLevelState(clampFontLevel(Number(localStorage.getItem("article-font-level") ?? 1)));
	}, []);
	const setFontLevel = (l) => {
		const v = clampFontLevel(l);
		setFontLevelState(v);
		localStorage.setItem("article-font-level", String(v));
	};
	const { data: comments = [] } = useComments(post?.id);
	const counted = (0, import_react.useRef)(null);
	const commentsRef = (0, import_react.useRef)(null);
	const articleRef = (0, import_react.useRef)(null);
	const html = (0, import_react.useMemo)(() => toHtml(post?.content), [post?.content]);
	const [htmlTop, htmlBottom] = (0, import_react.useMemo)(() => {
		if (typeof document === "undefined" || !html) return [html, ""];
		const box = document.createElement("div");
		box.innerHTML = html;
		const nodes = Array.from(box.childNodes);
		const paraIdx = nodes.map((n, i) => n.nodeName === "P" ? i : -1).filter((i) => i >= 0);
		if (paraIdx.length < 4) return [html, ""];
		const cut = (paraIdx[Math.ceil(paraIdx.length / 2) - 1] ?? 0) + 1;
		const ser = (list) => list.map((n) => n.outerHTML ?? n.textContent ?? "").join("");
		return [ser(nodes.slice(0, cut)), ser(nodes.slice(cut))];
	}, [html]);
	const keyPoints = (0, import_react.useMemo)(() => buildKeyPoints(html, post?.excerpt), [html, post?.excerpt]);
	const bodyRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => enhanceArticle(bodyRef.current), [
		htmlTop,
		htmlBottom,
		post?.id
	]);
	(0, import_react.useEffect)(() => {
		if (!post) return;
		document.title = `${post.title} | ${BRAND.name}`;
		const meta = document.querySelector("meta[name=\"description\"]");
		if (meta && post.excerpt) meta.setAttribute("content", post.excerpt.slice(0, 155));
		document.querySelector("meta[property=\"og:title\"]")?.setAttribute("content", document.title);
		document.querySelector("meta[property=\"og:description\"]")?.setAttribute("content", post.excerpt?.slice(0, 155) || BRAND.description);
		document.querySelector("meta[property=\"og:type\"]")?.setAttribute("content", "article");
		const img = post.image_url || FALLBACK_IMAGE;
		let ogImg = document.querySelector("meta[property=\"og:image\"]");
		if (!ogImg) {
			ogImg = document.createElement("meta");
			ogImg.setAttribute("property", "og:image");
			document.head.appendChild(ogImg);
		}
		ogImg.setAttribute("content", img);
		setCanonical(`/post/${post.slug}`);
		window.scrollTo({ top: 0 });
		return () => setJsonLd(null);
	}, [post]);
	(0, import_react.useEffect)(() => {
		if (!slug || counted.current === slug) return;
		counted.current = slug;
		supabase.rpc("increment_post_views", { _slug: slug }).then(() => void 0);
	}, [slug]);
	useReadTracking(post?.id, articleRef);
	const sameCategory = allPosts.filter((p) => p.category_id === post?.category_id);
	const related = sameCategory.filter((p) => p.id !== post?.id).slice(0, 4);
	const index = sameCategory.findIndex((p) => p.id === post?.id);
	const prev = index > 0 ? sameCategory[index - 1] : null;
	const next = index >= 0 && index < sameCategory.length - 1 ? sameCategory[index + 1] : null;
	const liveAuthor = useAuthorName(post?.author_id);
	const author = post?.author_id && liveAuthor ? liveAuthor : displayAuthor(post);
	const { data: authorAvatar } = useQuery({
		queryKey: ["author-profile", post?.author_id],
		enabled: !!post?.author_id,
		staleTime: 6e4,
		queryFn: async () => {
			const { data, error } = await supabase.rpc("author_profile", { _id: post.author_id });
			if (error) throw error;
			return data?.[0] ?? null;
		},
		select: (p) => p?.avatar_url ?? null
	});
	const role = authorRole(post);
	(0, import_react.useEffect)(() => {
		if (!post) return;
		setJsonLd(newsArticleSchema({
			title: post.title,
			slug: post.slug,
			excerpt: post.excerpt,
			image: post.image_url || FALLBACK_IMAGE,
			publishedAt: post.published_at,
			updatedAt: post.updated_at,
			author,
			authorId: post.author_id,
			category: post.categories ? {
				name_np: post.categories.name_np,
				slug: post.categories.slug
			} : null,
			publisherName: BRAND.name,
			publisherLogo: BRAND.logo
		}));
	}, [post, author]);
	const tags = (0, import_react.useMemo)(() => {
		if (!post) return [];
		if (post.seo_keywords?.length) return [post.categories?.name_np, ...post.seo_keywords].filter(Boolean);
		const words = post.title.split(/\s+/).filter((w) => w.length > 2).slice(0, 3);
		return [post.categories?.name_np, ...words].filter(Boolean);
	}, [post]);
	const scrollToComments = () => commentsRef.current?.scrollIntoView({
		behavior: "smooth",
		block: "start"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteLayout, {
		content: {
			kind: "post",
			slug,
			category: post?.categories?.slug,
			categories: post?.category_id ? [post.category_id] : []
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadingProgress, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "container mx-auto px-4 pt-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, { slot: "header" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "container mx-auto px-4 pb-10 pt-6 md:py-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					ref: articleRef,
					className: "min-w-0 xl:grid xl:grid-cols-[64px_minmax(0,1fr)] xl:gap-x-6",
					children: [
						isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-h-[100svh] space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-6 w-1/3 rounded-sm bg-muted animate-pulse" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-12 rounded-sm bg-muted animate-pulse" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[16/9] rounded-xl bg-muted animate-pulse" })
							]
						}),
						!isLoading && !post && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ok-surface p-12 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-2xl font-extrabold text-foreground",
								children: "समाचार भेटिएन"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
								to: "/",
								className: "mt-4 inline-flex items-center gap-2 text-nav-brand font-semibold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), " होमपेज फर्कनुहोस्"]
							})]
						}),
						post && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "hidden xl:row-span-2 xl:block",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "sticky top-24",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareBar, {
										title: post.title,
										postId: post.id,
										commentCount: comments.length,
										vertical: true,
										onCommentClick: scrollToComments
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
								className: "min-w-0 border-b border-nav-border pb-5 sm:pb-6",
								children: [
									post.categories && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
										to: `/category/${post.categories.slug}`,
										className: "inline-flex underline-offset-4 hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-nav-brand",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryCategoryLabel, { children: post.categories.name_np })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "mt-3 font-noto text-[1.75rem] font-bold !leading-[1.42] text-nav-ink sm:mt-4 sm:text-4xl lg:text-[2.75rem]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											style: { fontSize: `${titleScale(fontLevel)}em` },
											children: post.title
										})
									}),
									post.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-4 text-base leading-relaxed text-muted-foreground md:text-lg",
										children: post.excerpt
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted-foreground",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "w-9 h-9 overflow-hidden rounded-full ok-ink-band grid place-items-center text-sm font-extrabold",
													children: authorAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: authorAvatar,
														alt: "",
														className: "h-full w-full object-cover"
													}) : author.charAt(0)
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block text-sm font-bold text-foreground",
													children: author
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block text-xs",
													children: role
												})] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }),
													" ",
													timeAgoNp(post.published_at ?? post.created_at)
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: readingTimeNp(post.content) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }),
													" ",
													toNepaliDigits(totalViews(post)),
													" पटक पढिएको"
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CorrectionsNotice, { postId: post.id }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-4 xl:hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareBar, {
											title: post.title,
											postId: post.id,
											commentCount: comments.length
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid min-w-0 grid-cols-1 gap-8 pt-6 lg:grid-cols-12 lg:pt-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 lg:col-span-8",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, {
											slot: "post_top",
											className: "mt-5"
										}),
										post.video_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figure", {
											className: "mt-6 overflow-hidden rounded-md",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryVideo, {
												url: post.video_url,
												poster: post.image_url,
												title: post.title
											})
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
											className: "mt-6",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: post.image_url || FALLBACK_IMAGE,
												alt: post.title,
												loading: "eager",
												className: "aspect-[16/9] w-full rounded-md object-cover"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
												className: "mt-2 text-center text-xs text-muted-foreground",
												children: [post.categories?.name_np ? `${post.categories.name_np} · ` : "", post.image_url ? post.source_name ? `स्रोत : ${post.source_name}` : "" : `${BRAND.name} · प्रतीकात्मक चित्र`]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-6",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleToolbar, {
												title: post.title,
												postId: post.id,
												audioUrl: post.audio_url,
												audioStatus: post.audio_status,
												fontLevel,
												onFontLevel: setFontLevel
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-6",
											style: { "--article-fs": `${bodyPx(fontLevel)}px` },
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyPoints, { points: keyPoints })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											ref: bodyRef,
											"data-font-px": bodyPx(fontLevel),
											style: { "--article-fs": `${bodyPx(fontLevel)}px` },
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												"data-read-section": "body",
												className: "ok-prose mt-7",
												dangerouslySetInnerHTML: { __html: htmlTop }
											}), htmlBottom && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, {
												slot: "post_mid",
												className: "my-7"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "ok-prose",
												dangerouslySetInnerHTML: { __html: htmlBottom }
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											"data-read-section": "reactions",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReactionBar, { postId: post.id })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, {
											slot: "post_bottom",
											className: "mt-8"
										}),
										tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-8 flex flex-wrap items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5 text-sm font-bold text-foreground",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { className: "w-4 h-4 text-accent" }), " ट्यागहरू :"]
											}), tags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
												to: `/search?q=${encodeURIComponent(t)}`,
												className: "px-3 py-1 rounded-full bg-secondary text-xs font-semibold text-foreground hover:bg-accent hover:text-accent-foreground transition-colors",
												children: ["#", t]
											}, t))]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-8 rounded-lg border border-border bg-surface p-4 sm:flex sm:items-center sm:justify-between sm:gap-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mb-3 text-sm font-bold text-foreground sm:mb-0",
												children: "यो समाचार सेयर गर्नुहोस्"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareBar, {
												title: post.title,
												postId: post.id,
												commentCount: comments.length,
												compact: true,
												showEngagement: true,
												onCommentClick: scrollToComments
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											"data-read-section": "comments",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommentsSection, {
												ref: commentsRef,
												postId: post.id
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthorCard, {
											name: author,
											role,
											authorId: post.author_id,
											avatarUrl: authorAvatar ?? null
										}),
										(prev || next) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
											className: "mt-8 grid gap-3 sm:grid-cols-2",
											children: [prev && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
												to: `/post/${prev.slug}`,
												className: "ok-surface p-4 group",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs font-bold uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), " अघिल्लो"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "mt-1.5 block text-sm font-bold text-foreground group-hover:text-nav-brand line-clamp-2",
													children: prev.title
												})]
											}), next && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
												to: `/post/${next.slug}`,
												className: "ok-surface p-4 group sm:text-right",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs font-bold uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1",
													children: ["अर्को ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "mt-1.5 block text-sm font-bold text-foreground group-hover:text-nav-brand line-clamp-2",
													children: next.title
												})]
											})]
										}),
										related.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
											"data-read-section": "related",
											"aria-label": "सम्बन्धित समाचार",
											className: "mt-12",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mb-6 border-b border-nav-border pb-3",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
													className: "flex items-center gap-2 text-xl font-bold text-nav-ink",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "h-5 w-1 shrink-0 bg-nav-accent",
														"aria-hidden": true
													}), "सम्बन्धित समाचार"]
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "grid grid-cols-1 gap-x-6 gap-y-8 min-[480px]:grid-cols-2",
												children: related.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryStory, { post: r }, r.id))
											})]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "min-w-0 lg:col-span-4",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sidebar, { trending: allPosts })
								})]
							})
						] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "container mx-auto px-4 pb-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, { slot: "footer" })
			})
		]
	});
};
var SplitComponent = PostPage;
//#endregion
export { SplitComponent as component };
