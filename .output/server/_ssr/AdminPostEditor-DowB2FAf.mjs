import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as literalType, o as objectType, s as stringType } from "../_libs/zod.mjs";
import { o as useNavigate$1, s as useParams$1, t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { C as Trash2, Dt as LoaderCircle, En as Check, Gt as History, K as Save, U as Send, Un as ArrowLeft, _t as MessageSquareWarning, a as WandSparkles, an as Eye, fn as Copy, q as RotateCcw, u as User, xn as CircleAlert } from "../_libs/lucide-react.mjs";
import { m as useCategoryTree, n as HOUSE_AUTHOR } from "./useNews-DE_Yl6cp.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-aZMc60ul.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as sanitizeHtml, r as toHtml, t as RichTextEditor } from "./RichTextEditor-DNKXsu1m.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { n as confirmDialog } from "./ConfirmDialog-D3bylMCP.mjs";
import { n as adminNumber, r as adminTimeAgo } from "./adminLanguage-C41suL37.mjs";
import { t as createSsrRpc } from "./createSsrRpc-BTJLJkqA.mjs";
import { t as invokeServerFn } from "./invokeServerFn-DtDg8jL-.mjs";
import { t as FeaturedImageField } from "./FeaturedImageField-BLdcZjcC.mjs";
import { t as useAuthorName } from "./useAuthorName-CGHmnxQk.mjs";
import { t as VideoField } from "./VideoField-Ef5WFWWP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminPostEditor-DowB2FAf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var aiArticleAssist = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(createSsrRpc("4115a6267faa024c009053c995f1cd9d4c3109f5aad2c63f6b8da1101fd0b154"));
var articleAudio = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(createSsrRpc("b62a8c12a1862c6f9be743745c07dcd14d3aa35f523c6b212b2af1b5a91ce3f2"));
var AiAssistPanel = ({ content, onHeadline, onSummary, onKeywords, onPaste }) => {
	const [paste, setPaste] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [res, setRes] = (0, import_react.useState)(null);
	const run = async () => {
		const text = paste.trim() || content;
		if (text.replace(/<[^>]*>/g, " ").trim().length < 80) {
			toast.error("Write a few paragraphs before requesting AI suggestions.");
			return;
		}
		if (paste.trim() && !content.trim()) onPaste(paste.trim().split(/\n{2,}/).map((p) => `<p>${p.replace(/</g, "&lt;")}</p>`).join(""));
		setBusy(true);
		const { data, error } = await invokeServerFn(aiArticleAssist, { text });
		setBusy(false);
		if (error || data?.error) {
			let msg = data?.error;
			try {
				msg = msg ?? (await error?.context?.json?.())?.error;
			} catch {}
			toast.error(msg ?? "Unable to generate AI suggestions.");
			return;
		}
		setRes(data);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-border border-t-4 border-t-accent bg-card p-4 shadow-card sm:p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid h-9 w-9 place-items-center rounded-sm bg-primary text-primary-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "w-4 h-4" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-bold leading-tight text-foreground",
					children: "RONB Update AI Assistant"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: "Headlines, excerpt and SEO keywords"
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				rows: 3,
				value: paste,
				onChange: (e) => setPaste(e.target.value),
				placeholder: "Paste post content here, or leave blank to use the editor content.",
				className: "mt-3 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: run,
				disabled: busy,
				className: "ok-btn ok-btn-accent mt-2 text-sm disabled:opacity-60",
				children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "w-4 h-4" }), busy ? "Generating suggestions…" : "Generate AI Suggestions"]
			}),
			res && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold text-muted-foreground mb-1.5",
						children: "Suggested Headlines"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1.5",
						children: res.headlines.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								onHeadline(h);
								toast.success("Headline applied.");
							},
							className: "w-full text-left flex items-start gap-2 rounded-lg bg-card border border-border px-3 py-2 text-sm font-semibold hover:border-accent",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 mt-0.5 text-accent shrink-0" }),
								" ",
								h
							]
						}, h))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold text-muted-foreground mb-1.5",
							children: "Excerpt"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rounded-lg bg-card border border-border px-3 py-2 text-sm",
							children: res.summary
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								onSummary(res.summary);
								toast.success("Excerpt applied.");
							},
							className: "mt-1.5 text-xs font-bold text-accent",
							children: "Use as Excerpt"
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold text-muted-foreground mb-1.5",
							children: "SEO Keywords"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: res.keywords.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-card border border-border px-2.5 py-0.5 text-xs",
								children: k
							}, k))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1.5 flex gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									onKeywords(res.keywords);
									toast.success("Keywords applied.");
								},
								className: "text-xs font-bold text-accent",
								children: "Apply to Post"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									navigator.clipboard.writeText(res.keywords.join(", "));
									toast.success("Copied.");
								},
								className: "inline-flex items-center gap-1 text-xs font-bold text-accent",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" }), " Copy All"]
							})]
						})
					] })
				]
			})
		]
	});
};
var box = "w-full rounded-md border border-border bg-background px-2.5 py-2 text-sm outline-hidden focus:border-accent";
/** Revision history, reporter feedback and public corrections for one story. */
var EditorialPanel = ({ postId, status, onRestore, onSentBack }) => {
	const { can } = useAuth();
	const qc = useQueryClient();
	const canEdit = can("posts.publish");
	const [note, setNote] = (0, import_react.useState)("");
	const [correction, setCorrection] = (0, import_react.useState)("");
	const { data: revisions = [] } = useQuery({
		queryKey: ["revisions", postId],
		queryFn: async () => {
			const { data, error } = await supabase.from("post_revisions").select("id,title,excerpt,content,status,created_at").eq("post_id", postId).order("created_at", { ascending: false }).limit(30);
			if (error) throw error;
			return data ?? [];
		}
	});
	const { data: feedback } = useQuery({
		queryKey: ["rejection-note", postId],
		queryFn: async () => {
			const { data } = await supabase.from("posts").select("rejection_note").eq("id", postId).maybeSingle();
			return data?.rejection_note ?? null;
		}
	});
	const { data: corrections = [] } = useQuery({
		queryKey: ["corrections", postId],
		queryFn: async () => {
			const { data } = await supabase.from("post_corrections").select("id,correction_text,applied_at").eq("post_id", postId).order("applied_at", { ascending: false });
			return data ?? [];
		}
	});
	const sendBack = async () => {
		if (note.trim().length < 5) {
			toast.error("Describe the changes required for the reporter.");
			return;
		}
		const { error } = await supabase.from("posts").update({
			status: "draft",
			rejection_note: note.trim(),
			published_at: null,
			scheduled_at: null
		}).eq("id", postId);
		if (error) {
			toast.error("Unable to send.");
			return;
		}
		toast.success("Post returned to the reporter with feedback.");
		setNote("");
		qc.invalidateQueries({ queryKey: ["rejection-note", postId] });
		qc.invalidateQueries({ queryKey: ["admin", "posts"] });
		onSentBack();
	};
	const addCorrection = async () => {
		if (correction.trim().length < 5) {
			toast.error("Enter the correction details.");
			return;
		}
		const { error } = await supabase.from("post_corrections").insert({
			post_id: postId,
			correction_text: correction.trim()
		});
		if (error) {
			toast.error("Unable to add the correction.");
			return;
		}
		setCorrection("");
		toast.success("The correction notice will appear on the public post.");
		qc.invalidateQueries({ queryKey: ["corrections", postId] });
	};
	const removeCorrection = async (cid) => {
		await supabase.from("post_corrections").delete().eq("id", cid);
		qc.invalidateQueries({ queryKey: ["corrections", postId] });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-md border border-border bg-secondary/60 p-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex items-center gap-1.5 font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareWarning, { className: "h-4 w-4 text-primary" }), " Editor Feedback"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 whitespace-pre-line text-muted-foreground",
					children: feedback
				})]
			}),
			canEdit && status === "review" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold",
						children: "Return with Feedback"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: box,
						rows: 3,
						value: note,
						onChange: (e) => setNote(e.target.value),
						maxLength: 1e3,
						placeholder: "Describe the required changes…"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						onClick: sendBack,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), " Return to Reporter"]
					})
				]
			}),
			canEdit && status === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-1.5 text-sm font-bold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4" }), " Public Corrections"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: box,
						rows: 2,
						value: correction,
						onChange: (e) => setCorrection(e.target.value),
						maxLength: 500,
						placeholder: "e.g. A previously reported figure has been corrected."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						onClick: addCorrection,
						children: "Add Correction"
					}),
					corrections.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-start justify-between gap-2 text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							adminTimeAgo(c.applied_at),
							" — ",
							c.correction_text
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-destructive",
							onClick: () => removeCorrection(c.id),
							children: "Remove"
						})]
					}, c.id))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex items-center gap-1.5 text-sm font-bold",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4" }),
						" Revisions (",
						revisions.length,
						")"
					]
				}),
				!revisions.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs text-muted-foreground",
					children: "Previous versions appear here after you save an edit."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 max-h-64 space-y-1.5 overflow-y-auto",
					children: revisions.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-2 rounded-md border border-border p-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate font-semibold text-foreground",
								children: r.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: adminTimeAgo(r.created_at)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "inline-flex shrink-0 items-center gap-1 font-semibold text-primary",
							onClick: async () => {
								if (await confirmDialog("Restore this revision in the editor? Save Changes to apply it.")) onRestore(r);
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), " Restore"]
						})]
					}, r.id))
				})
			] })
		]
	});
};
var slugify = (s) => s.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80) || `post-${Date.now()}`;
/** ISO <-> value for <input type="datetime-local"> in the browser's local zone. */
var toLocalInput = (iso) => {
	if (!iso) return "";
	const d = new Date(iso);
	const off = d.getTimezoneOffset() * 6e4;
	return new Date(d.getTime() - off).toISOString().slice(0, 16);
};
var schema = objectType({
	title: stringType().trim().min(3, { message: "Title must contain at least 3 characters." }).max(200),
	excerpt: stringType().trim().max(400).optional(),
	content: stringType().trim().min(10, { message: "Post content must contain at least 10 characters." }).max(12e4),
	image_url: stringType().trim().url({ message: "Enter a valid image URL." }).max(4096).optional().or(literalType(""))
});
var field = "w-full rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40 focus:border-accent";
var label = "block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5";
var panel = "rounded-xl border border-border bg-card p-4 sm:p-5";
var panelTitle = "text-sm font-bold text-foreground mb-3.5";
var AdminPostEditor = () => {
	const { id } = useParams$1();
	const isNew = !id || id === "new";
	const navigate = useNavigate$1();
	const qc = useQueryClient();
	const { user, isAdmin, isSuperadmin, isReporter, isWriter, can } = useAuth();
	const { data: categories = [] } = useCategoryTree();
	const [form, setForm] = (0, import_react.useState)({
		title: "",
		excerpt: "",
		seo_keywords: [],
		content: "",
		image_url: "",
		video_url: "",
		category_id: "",
		status: "draft",
		scheduled_at: "",
		is_featured: false,
		is_breaking: false,
		is_sample: false,
		manual_views: 0
	});
	const [loading, setLoading] = (0, import_react.useState)(!isNew);
	const [loadedStatus, setLoadedStatus] = (0, import_react.useState)("draft");
	const reporterLocked = isReporter && !isNew && loadedStatus !== "draft" && loadedStatus !== "review";
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [imageUploading, setImageUploading] = (0, import_react.useState)(false);
	const [publishedAt, setPublishedAt] = (0, import_react.useState)(null);
	const [slug, setSlug] = (0, import_react.useState)("");
	const [realViews, setRealViews] = (0, import_react.useState)(0);
	const [profileName, setProfileName] = (0, import_react.useState)("");
	const [postAuthor, setPostAuthor] = (0, import_react.useState)({
		id: null,
		name: null
	});
	/** The signed-in writer's display name; falls back to the house byline. */
	(0, import_react.useEffect)(() => {
		if (!user) return;
		(async () => {
			const { data } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
			setProfileName(data?.full_name?.trim() || user.email?.split("@")[0] || "");
		})();
	}, [user]);
	(0, import_react.useEffect)(() => {
		if (isNew) return;
		(async () => {
			if (!id) return;
			const { data, error } = await supabase.from("posts").select("title,excerpt,seo_keywords,content,image_url,video_url,category_id,status,scheduled_at,is_featured,is_breaking,is_sample,total_views,published_at,slug,author_id,author_name").eq("id", id).maybeSingle();
			if (error) toast.error(error.message);
			let counts = {
				views: data?.total_views ?? 0,
				manual_views: 0
			};
			if (data && isSuperadmin) {
				const { data: vc } = await supabase.rpc("post_view_counts", { _post_id: id });
				const row = Array.isArray(vc) ? vc[0] : null;
				if (row) counts = {
					views: row.views ?? 0,
					manual_views: row.manual_views ?? 0
				};
			}
			if (data) {
				setForm({
					title: data.title ?? "",
					excerpt: data.excerpt ?? "",
					seo_keywords: data.seo_keywords ?? [],
					content: toHtml(data.content),
					image_url: data.image_url ?? "",
					video_url: data.video_url ?? "",
					category_id: data.category_id ?? "",
					status: data.status ?? "draft",
					scheduled_at: toLocalInput(data.scheduled_at),
					is_featured: !!data.is_featured,
					is_breaking: !!data.is_breaking,
					is_sample: !!data.is_sample,
					manual_views: counts.manual_views
				});
				setRealViews(counts.views);
				setLoadedStatus(data.status ?? "draft");
				setPublishedAt(data.published_at ?? null);
				setSlug(data.slug ?? "");
				setPostAuthor({
					id: data.author_id ?? null,
					name: data.author_name ?? null
				});
			}
			setLoading(false);
		})();
	}, [
		id,
		isNew,
		isSuperadmin
	]);
	const liveAuthor = useAuthorName(postAuthor.id);
	const byline = isNew ? profileName || HOUSE_AUTHOR : postAuthor.id ? liveAuthor || postAuthor.name?.trim() || HOUSE_AUTHOR : HOUSE_AUTHOR;
	const [summarizing, setSummarizing] = (0, import_react.useState)(false);
	const regenerateSummary = async () => {
		const text = form.content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
		if (text.length < 80) {
			toast.error("Add more post content before generating an excerpt.");
			return;
		}
		setSummarizing(true);
		const { data, error } = await invokeServerFn(aiArticleAssist, { text });
		setSummarizing(false);
		if (error || data?.error || !data?.summary) {
			toast.error(data?.error ?? error?.message ?? "Unable to generate the excerpt.");
			return;
		}
		setForm((f) => ({
			...f,
			excerpt: String(data.summary).slice(0, 400)
		}));
		toast.success("Excerpt generated. Save Changes to apply it.");
	};
	/** Builds the AI summary (when empty) and the listen-to-news audio in the background. */
	const generateAudio = (postId) => {
		toast.info("Generating the AI excerpt and audio…");
		invokeServerFn(articleAudio, { post_id: postId }).then(({ data, error }) => {
			if (error || data?.error) {
				toast.error(`Unable to generate audio: ${data?.error ?? error?.message ?? ""}`);
				return;
			}
			if (data?.summary) setForm((f) => f.excerpt ? f : {
				...f,
				excerpt: data.summary
			});
			toast.success("Post audio generated.");
			qc.invalidateQueries({ queryKey: ["posts"] });
		});
	};
	const save = async (e, overrideStatus) => {
		e.preventDefault();
		if (imageUploading) {
			toast.info("Wait for the image upload to finish.");
			return;
		}
		const parsed = schema.safeParse(form);
		if (!parsed.success) {
			toast.error(parsed.error.errors[0]?.message ?? "Please check the form.");
			return;
		}
		const status = overrideStatus ?? form.status;
		if (isReporter && status !== "draft" && status !== "review") {
			toast.error("Reporters can only save drafts or submit posts for review.");
			return;
		}
		if (status === "scheduled" && !form.scheduled_at) {
			toast.error("Choose a publication date and time.");
			return;
		}
		if (status === "scheduled" && new Date(form.scheduled_at).getTime() <= Date.now()) {
			toast.error("Choose a future publication time.");
			return;
		}
		setSaving(true);
		const payload = {
			title: form.title.trim(),
			excerpt: form.excerpt.trim() || null,
			seo_keywords: form.seo_keywords,
			content: sanitizeHtml(form.content).trim(),
			image_url: form.image_url.trim() || null,
			video_url: form.video_url.trim() || null,
			category_id: form.category_id || null,
			status,
			is_featured: form.is_featured,
			is_breaking: form.is_breaking,
			is_sample: form.is_sample,
			...isSuperadmin ? { manual_views: form.manual_views } : {},
			scheduled_at: status === "scheduled" ? new Date(form.scheduled_at).toISOString() : null,
			published_at: status === "published" ? publishedAt ?? (/* @__PURE__ */ new Date()).toISOString() : null,
			...status === "review" || status === "published" ? { rejection_note: null } : {}
		};
		try {
			if (isNew) {
				const { data, error } = await supabase.from("posts").insert({
					...payload,
					slug: `${slugify(form.title)}-${Date.now().toString(36).slice(-4)}`,
					author_id: user?.id ?? null,
					author_name: profileName || HOUSE_AUTHOR
				}).select("id").single();
				if (error) throw error;
				toast.success(status === "published" ? "Post published." : "Post saved.");
				if (status === "published" || status === "scheduled") generateAudio(data.id);
				navigate(`/admin/posts/${data.id}`, { replace: true });
			} else {
				if (!id) return;
				const { error } = await supabase.from("posts").update(postAuthor.id ? {
					...payload,
					author_name: byline
				} : payload).eq("id", id);
				if (error) throw error;
				setPublishedAt(payload.published_at);
				setForm((f) => ({
					...f,
					status
				}));
				setLoadedStatus(status);
				toast.success("Changes saved.");
				if (status === "published" || status === "scheduled") generateAudio(id);
				qc.invalidateQueries({ queryKey: ["revisions", id] });
			}
			qc.invalidateQueries({ queryKey: ["admin", "posts"] });
			qc.invalidateQueries({ queryKey: ["posts"] });
		} catch (err) {
			toast.error(err.message);
		} finally {
			setSaving(false);
		}
	};
	const remove = async () => {
		if (isNew || !id || !await confirmDialog("This post will be deleted permanently and can't be restored.", {
			title: "Delete this post?",
			confirmLabel: "Delete"
		})) return;
		const { error } = await supabase.from("posts").delete().eq("id", id);
		if (error) {
			toast.error(error.message);
			return;
		}
		qc.invalidateQueries({ queryKey: ["admin", "posts"] });
		qc.invalidateQueries({ queryKey: ["posts"] });
		toast.success("Post deleted.");
		navigate("/admin/posts", { replace: true });
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid place-items-center py-20",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-6 h-6 animate-spin text-accent" })
	});
	if (!isNew && !isAdmin && postAuthor.id !== user?.id) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg rounded-xl border border-border bg-card p-8 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-bold text-foreground",
				children: "You can only edit your own posts"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: [
					"This post was written by ",
					byline,
					". Only its author or an administrator can edit it."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
				to: "/admin/posts",
				className: "mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " All Posts"]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: (e) => save(e),
		className: "w-full space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
					to: "/admin/posts",
					className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-accent",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), " All Posts"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-2xl font-extrabold text-foreground",
					children: isNew ? "Add New Post" : "Edit Post"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [!isNew && form.status === "published" && slug && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: `/post/${slug}`,
					target: "_blank",
					rel: "noreferrer",
					className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border text-sm font-semibold text-foreground hover:border-accent hover:text-accent transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" }), " View"]
				}), !isNew && isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: remove,
					className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-destructive/40 text-sm font-semibold text-destructive hover:bg-destructive/10 transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" }), " Delete Permanently"]
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_360px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: panel,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "title",
							className: label,
							children: "Title"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "title",
							className: `${field} text-lg font-bold`,
							maxLength: 200,
							value: form.title,
							onChange: (e) => setForm({
								...form,
								title: e.target.value
							}),
							required: true
						})] }), isNew ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-xs text-muted-foreground",
							children: "An AI excerpt is generated after publication and can be edited later."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "excerpt",
									className: label,
									children: "Excerpt"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: regenerateSummary,
									disabled: summarizing,
									className: "mb-1.5 inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-semibold text-primary hover:bg-accent/10 disabled:opacity-50",
									children: summarizing ? "Generating…" : "Regenerate with AI"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								id: "excerpt",
								rows: 3,
								maxLength: 400,
								className: field,
								value: form.excerpt,
								onChange: (e) => setForm({
									...form,
									excerpt: e.target.value
								})
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiAssistPanel, {
						content: form.content,
						onHeadline: (h) => setForm((f) => ({
							...f,
							title: h
						})),
						onSummary: (x) => setForm((f) => ({
							...f,
							excerpt: x.slice(0, 400)
						})),
						onKeywords: (k) => setForm((f) => ({
							...f,
							seo_keywords: k.slice(0, 12)
						})),
						onPaste: (html) => setForm((f) => ({
							...f,
							content: html
						}))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: panel,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "seo",
							className: label,
							children: "SEO Keywords (comma-separated)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "seo",
							value: form.seo_keywords.join(", "),
							onChange: (e) => setForm({
								...form,
								seo_keywords: e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
							}),
							className: "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: panel,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "content",
								className: label,
								children: "Content"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RichTextEditor, {
								value: form.content,
								onChange: (html) => setForm({
									...form,
									content: html
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1.5 text-xs text-muted-foreground",
								children: [
									"Write in the visual editor or use ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: "HTML"
									}),
									" to edit the code. Add images, YouTube videos, quotes and lists."
								]
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "space-y-5 xl:sticky xl:top-20 xl:self-start",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: panel,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: panelTitle,
								children: "Publish"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "status",
								className: label,
								children: "Status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "status",
								className: field,
								value: form.status,
								onChange: (e) => setForm({
									...form,
									status: e.target.value
								}),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "draft",
										children: "Draft"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "review",
										children: "Pending Review"
									}),
									!isReporter && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "scheduled",
										children: "Scheduled"
									}),
									(!isReporter || form.status === "published") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "published",
										children: "Published"
									})
								]
							}),
							form.status === "scheduled" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "scheduled_at",
										className: label,
										children: "Publication Date and Time"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "scheduled_at",
										type: "datetime-local",
										className: field,
										value: form.scheduled_at,
										onChange: (e) => setForm({
											...form,
											scheduled_at: e.target.value
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1.5 text-xs text-muted-foreground",
										children: "The post will publish automatically at the scheduled time."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex items-center gap-2.5 rounded-lg bg-secondary/60 px-3 py-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid place-items-center w-8 h-8 rounded-full ok-ink-band text-sm font-extrabold",
										children: byline.charAt(0)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-[11px] text-muted-foreground",
											children: "Author"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-sm font-bold text-foreground truncate",
											children: byline
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-4 h-4 ml-auto text-muted-foreground" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex flex-col gap-2.5",
								children: [
									reporterLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "rounded-lg bg-secondary px-3 py-2 text-xs text-muted-foreground",
										children: "This post is already published. Only editors can make changes."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "submit",
										disabled: saving || reporterLocked,
										className: "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-accent-foreground font-bold hover:bg-accent/90 transition-colors disabled:opacity-60",
										children: [saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4" }), "Save Changes"]
									}),
									isReporter && !reporterLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: saving,
										onClick: (e) => save(e, "review"),
										className: "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-colors disabled:opacity-60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" }), " Submit for Review"]
									}),
									!isReporter && form.status !== "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: saving,
										onClick: (e) => save(e, "published"),
										className: "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-colors disabled:opacity-60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" }), " Publish"]
									}),
									!isReporter && form.status === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: saving,
										onClick: (e) => save(e, "draft"),
										className: "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-border font-bold text-foreground hover:border-accent hover:text-accent transition-colors disabled:opacity-60",
										children: "Switch to Draft"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: panel,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: panelTitle,
							children: "Category"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "category",
							"aria-label": "Category",
							className: field,
							value: form.category_id,
							onChange: (e) => setForm({
								...form,
								category_id: e.target.value
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "— Select —"
							}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("optgroup", {
								label: c.name_np,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: c.id,
									children: [c.name_np, " (Parent)"]
								}), c.children.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: sub.id,
									children: ["\xA0\xA0", sub.name_np]
								}, sub.id))]
							}, c.id))]
						})]
					}),
					!isReporter && !isWriter && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: panel,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: panelTitle,
							children: "Post Options"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: [...isReporter ? [] : [{
								key: "is_featured",
								text: "Featured Post"
							}, {
								key: "is_breaking",
								text: "Breaking News"
							}]].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2.5 text-sm text-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									className: "accent-[hsl(var(--accent))]",
									checked: form[opt.key],
									onChange: (e) => setForm({
										...form,
										[opt.key]: e.target.checked
									})
								}), opt.text]
							}, opt.key))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: panel,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: panelTitle,
							children: "Featured Image"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeaturedImageField, {
							value: form.image_url,
							disabled: reporterLocked || saving,
							onBusyChange: setImageUploading,
							onChange: (image_url) => setForm((current) => ({
								...current,
								image_url
							}))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: panel,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: panelTitle,
							children: "Story Video"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoField, {
							value: form.video_url,
							poster: form.image_url,
							disabled: reporterLocked || saving,
							onChange: (video_url) => setForm((current) => ({
								...current,
								video_url
							}))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: panel,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: panelTitle,
							children: "Views"
						}), isSuperadmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "manual_views",
								className: label,
								children: "Manual Views"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "manual_views",
								type: "number",
								min: 0,
								className: field,
								value: form.manual_views,
								onChange: (e) => setForm({
									...form,
									manual_views: Math.max(0, Number(e.target.value) || 0)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 grid grid-cols-2 gap-3 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg bg-secondary/60 py-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground",
										children: "Recorded Views"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg font-bold text-foreground",
										children: adminNumber(realViews)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg bg-accent/10 py-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground",
										children: "Total Views"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg font-bold text-accent",
										children: adminNumber(realViews + (form.manual_views || 0))
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted-foreground",
								children: "Manual views set the starting count. Recorded views increase as readers open the post."
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg bg-accent/10 py-3 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: "Total Views"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-lg font-bold text-accent",
								children: adminNumber(realViews + (form.manual_views || 0))
							})]
						})]
					}),
					!isNew && id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: panel,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditorialPanel, {
							postId: id,
							status: loadedStatus,
							onRestore: (r) => {
								setForm((f) => ({
									...f,
									title: r.title,
									excerpt: r.excerpt ?? "",
									content: toHtml(r.content)
								}));
								toast.success("Revision restored in the editor. Save Changes to apply it.");
							},
							onSentBack: () => {
								setLoadedStatus("draft");
								setForm((f) => ({
									...f,
									status: "draft"
								}));
							}
						})
					})
				]
			})]
		})]
	});
};
//#endregion
export { AdminPostEditor as t };
