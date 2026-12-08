import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as supabase } from "./client-BqXUOM6H.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as Navigate, t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { Dt as LoaderCircle, En as Check, Fn as Bell, et as Plus, m as Upload } from "../_libs/lucide-react.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-B4q0NYSV.mjs";
import { r as promptDialog } from "./ConfirmDialog-D3bylMCP.mjs";
import { _ as usePublishedPosts, c as toNepaliDigits, p as useCategories } from "./useNews-PwtVzm2N.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as createSsrRpc } from "./createSsrRpc-C-lUny_R.mjs";
import { t as invokeServerFn } from "./invokeServerFn-DtDg8jL-.mjs";
import { r as SiteLayout, s as useSavedSearches } from "./SiteLayout-BFLtttxP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profile-CdlfjNhC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var deleteAccount = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(createSsrRpc("7c9887f93bc960ffc249c7ce7c85e8bcd389d30f99c961e0a0233ab9054e8729"));
var PROFILE_PHOTO_BUCKET = "profile-photos";
var PROFILE_PHOTO_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp"
];
function validateProfilePhoto(file) {
	if (!PROFILE_PHOTO_TYPES.includes(file.type)) return "JPG, PNG वा WebP फोटो छान्नुहोस्";
	if (file.size > 5242880) return "फोटो ५ MB भन्दा सानो हुनुपर्छ";
	if (file.size === 0) return "खाली फोटो अपलोड गर्न मिल्दैन";
	return null;
}
var input = "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40";
var lbl = "block text-xs font-bold text-muted-foreground mb-1.5";
var FIELDS = [
	["full_name", "पूरा नाम"],
	["facebook_url", "Facebook"],
	["twitter_url", "X / Twitter"],
	["youtube_url", "YouTube"],
	["website_url", "वेबसाइट"]
];
var ProfilePage = () => {
	const { user, loading, isStaff } = useAuth();
	const qc = useQueryClient();
	const { data: categories = [] } = useCategories();
	const { data: posts = [] } = usePublishedPosts();
	const saved = useSavedSearches();
	const [form, setForm] = (0, import_react.useState)({
		full_name: "",
		avatar_url: "",
		facebook_url: "",
		twitter_url: "",
		youtube_url: "",
		website_url: "",
		bio: ""
	});
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => {
			if (data) setForm({
				full_name: data.full_name ?? "",
				avatar_url: data.avatar_url ?? "",
				facebook_url: data.facebook_url ?? "",
				twitter_url: data.twitter_url ?? "",
				youtube_url: data.youtube_url ?? "",
				website_url: data.website_url ?? "",
				bio: data.bio ?? ""
			});
		});
	}, [user]);
	const { data: follows = [] } = useQuery({
		queryKey: ["follows", user?.id],
		enabled: !!user,
		queryFn: async () => (await supabase.from("category_follows").select("category_id,last_seen_at")).data ?? []
	});
	const newCount = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		for (const f of follows) m.set(f.category_id, posts.filter((p) => p.category_id === f.category_id && p.published_at && p.published_at > f.last_seen_at).length);
		return m;
	}, [follows, posts]);
	if (!loading && !user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/auth",
		replace: true
	});
	const changePassword = async (e) => {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		const current_password = String(fd.get("current") ?? "");
		const password = String(fd.get("next") ?? "");
		if (password.length < 12) {
			toast.error("नयाँ पासवर्ड कम्तीमा १२ अक्षरको हुनुपर्छ");
			return;
		}
		if (password !== String(fd.get("confirm") ?? "")) {
			toast.error("दुवै नयाँ पासवर्ड मिलेनन्");
			return;
		}
		const { error } = await supabase.auth.updateUser({
			password,
			current_password
		});
		if (error?.code === "weak_password") {
			toast.error("यो पासवर्ड चुहिएको वा कमजोर सूचीमा छ। अर्को बलियो पासवर्ड राख्नुहोस्।");
			return;
		}
		if (error) {
			toast.error("पासवर्ड परिवर्तन हुन सकेन — हालको पासवर्ड जाँच्नुहोस्");
			return;
		}
		e.currentTarget.reset();
		await supabase.auth.signOut({ scope: "others" });
		toast.success("पासवर्ड परिवर्तन भयो; अन्य उपकरणबाट साइन आउट गरियो");
	};
	const deleteAccount$1 = async () => {
		if (await promptDialog("खाता र व्यक्तिगत विवरण स्थायी रूपमा मेटिनेछ। पुष्टि गर्न DELETE टाइप गर्नुहोस्।", "", {
			title: "खाता मेटाउनुहोस्",
			placeholder: "DELETE",
			requireText: "DELETE",
			destructive: true,
			confirmLabel: "स्थायी रूपमा मेटाउनुहोस्"
		}) !== "DELETE") return;
		const { data, error } = await invokeServerFn(deleteAccount, { confirm: "DELETE" });
		if (error || data?.error) {
			toast.error(data?.error ?? "खाता मेटाउन सकिएन");
			return;
		}
		await supabase.auth.signOut();
		toast.success("तपाईंको खाता मेटाइयो");
		window.location.assign("/");
	};
	const refreshAuthors = () => {
		qc.invalidateQueries({ queryKey: ["author-profile"] });
		qc.invalidateQueries({ queryKey: ["author-name"] });
	};
	const uploadPhoto = async (file) => {
		if (!file || !user) return;
		const invalid = validateProfilePhoto(file);
		if (invalid) {
			toast.error(invalid);
			return;
		}
		setUploading(true);
		const ext = file.type === "image/jpeg" ? "jpg" : file.type === "image/webp" ? "webp" : "png";
		const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
		try {
			const { error: uploadError } = await supabase.storage.from(PROFILE_PHOTO_BUCKET).upload(path, file, { contentType: file.type });
			if (uploadError) throw uploadError;
			const { data, error: linkError } = await supabase.storage.from(PROFILE_PHOTO_BUCKET).createSignedUrl(path, 31536e4);
			if (linkError || !data?.signedUrl) throw linkError || /* @__PURE__ */ new Error("फोटो लिंक बनाउन सकिएन");
			const { error } = await supabase.from("profiles").update({ avatar_url: data.signedUrl }).eq("id", user.id).select("id").single();
			if (error) {
				await supabase.storage.from(PROFILE_PHOTO_BUCKET).remove([path]);
				throw error;
			}
			setForm((current) => ({
				...current,
				avatar_url: data.signedUrl
			}));
			refreshAuthors();
			toast.success("प्रोफाइल फोटो परिवर्तन भयो");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "फोटो अपलोड हुन सकेन");
		} finally {
			setUploading(false);
		}
	};
	const save = async (e) => {
		e.preventDefault();
		if (!user || uploading) return;
		for (const k of [
			"facebook_url",
			"twitter_url",
			"youtube_url",
			"website_url"
		]) if (form[k] && !/^https:\/\//.test(form[k])) {
			toast.error("लिंक https:// बाट सुरु हुनुपर्छ");
			return;
		}
		setBusy(true);
		const clean = {
			...Object.fromEntries(Object.entries(form).filter(([k]) => k !== "avatar_url").map(([k, v]) => [k, v.trim().slice(0, k === "bio" ? 600 : 300) || null])),
			avatar_url: form.avatar_url || null
		};
		const { error } = await supabase.from("profiles").update(clean).eq("id", user.id).select("id").single();
		setBusy(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("प्रोफाइल सेभ भयो");
		refreshAuthors();
	};
	const toggle = async (catId, on) => {
		if (!user) return;
		const { error } = on ? await supabase.from("category_follows").delete().eq("category_id", catId).eq("user_id", user.id) : await supabase.from("category_follows").insert({
			user_id: user.id,
			category_id: catId
		});
		if (error) {
			toast.error(error.message);
			return;
		}
		qc.invalidateQueries({ queryKey: ["follows"] });
	};
	const markSeen = async (catId) => {
		if (!user) return;
		await supabase.from("category_follows").update({ last_seen_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("category_id", catId).eq("user_id", user.id);
		qc.invalidateQueries({ queryKey: ["follows"] });
	};
	const followed = new Set(follows.map((f) => f.category_id));
	const roots = categories.filter((c) => !c.parent_id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "container mx-auto py-8 grid gap-8 lg:grid-cols-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: save,
			className: "lg:col-span-7 rounded-xl border border-border bg-card p-5 sm:p-6 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-16 h-16 rounded-full bg-accent text-accent-foreground grid place-items-center text-2xl font-extrabold overflow-hidden",
						children: form.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: form.avatar_url,
							alt: "प्रोफाइल फोटो",
							className: "w-full h-full object-cover"
						}) : (form.full_name || user?.email || "?").charAt(0)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-extrabold",
							children: "मेरो प्रोफाइल"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: user?.email
						}),
						isStaff && user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: `/author/${user.id}`,
							className: "text-sm font-bold text-accent",
							children: "लेखक पेज हेर्नुहोस् →"
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						disabled: uploading || busy,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: uploading || busy ? "pointer-events-none opacity-60" : "cursor-pointer",
							children: [
								uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {}),
								uploading ? "अपलोड हुँदैछ…" : "फोटो परिवर्तन गर्नुहोस्",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "file",
									accept: "image/jpeg,image/png,image/webp",
									"aria-label": "प्रोफाइल फोटो अपलोड",
									className: "sr-only",
									disabled: uploading || busy,
									onChange: (e) => {
										const file = e.target.files?.[0];
										e.target.value = "";
										uploadPhoto(file);
									}
								})
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm text-muted-foreground",
						children: "JPG, PNG, WebP · अधिकतम ५ MB"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid sm:grid-cols-2 gap-4",
					children: FIELDS.map(([k, t]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: k,
						className: lbl,
						children: t
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: k,
						value: form[k],
						onChange: (e) => setForm({
							...form,
							[k]: e.target.value
						}),
						className: input
					})] }, k))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "bio",
					className: lbl,
					children: "परिचय (Bio)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					id: "bio",
					rows: 4,
					maxLength: 600,
					value: form.bio,
					onChange: (e) => setForm({
						...form,
						bio: e.target.value
					}),
					className: input
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					disabled: busy || uploading || !user,
					children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), " सेभ गर्नुहोस्"]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:col-span-5 space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-xl border border-border bg-card p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-bold text-lg flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-5 h-5 text-accent" }), " फलो गरिएका श्रेणी"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-1",
							children: "फलो गरेको श्रेणीमा नयाँ समाचार आएपछि यहाँ देखिन्छ।"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 flex flex-wrap gap-2",
							children: roots.map((c) => {
								const on = followed.has(c.id);
								const n = newCount.get(c.id) ?? 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center rounded-full border border-border overflow-hidden text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => toggle(c.id, on),
										className: `px-3 py-1 inline-flex items-center gap-1 font-semibold ${on ? "bg-accent text-accent-foreground" : "hover:bg-secondary"}`,
										children: [
											on ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }),
											" ",
											c.name_np
										]
									}), on && n > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
										to: `/category/${c.slug}`,
										onClick: () => markSeen(c.id),
										className: "px-2 py-1 bg-destructive text-destructive-foreground text-xs font-bold",
										children: [toNepaliDigits(n), " नयाँ"]
									})]
								}, c.id);
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-xl border border-border bg-card p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold text-lg",
						children: "सेभ गरिएका खोज"
					}), saved.searches.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground mt-2",
						children: ["अहिलेसम्म कुनै खोज सेभ छैन। ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: "/search",
							className: "text-accent font-bold",
							children: "खोज्नुहोस्"
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 space-y-2",
						children: saved.searches.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
							to: `/search?${s.params}`,
							onClick: () => saved.markSeen(s.id),
							className: "flex justify-between text-sm font-semibold hover:text-accent",
							children: [s.name, s.fresh.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-bold text-destructive",
								children: [toNepaliDigits(s.fresh.length), " नयाँ"]
							})]
						}) }, s.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: changePassword,
					className: "rounded-xl border border-border bg-card p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-bold text-lg",
							children: "पासवर्ड परिवर्तन"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "current",
							type: "password",
							autoComplete: "current-password",
							placeholder: "हालको पासवर्ड",
							required: true,
							className: input
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "next",
							type: "password",
							autoComplete: "new-password",
							placeholder: "नयाँ पासवर्ड (कम्तीमा १२ अक्षर)",
							minLength: 12,
							required: true,
							className: input
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "confirm",
							type: "password",
							autoComplete: "new-password",
							placeholder: "नयाँ पासवर्ड फेरि",
							minLength: 12,
							required: true,
							className: input
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							variant: "outline",
							children: "पासवर्ड परिवर्तन गर्नुहोस्"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-xl border border-destructive/30 bg-card p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-bold text-lg",
							children: "खाता मेटाउनुहोस्"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground mt-1",
							children: "तपाईंको प्रोफाइल, फोटो, फलो र सेभ गरिएका खोज स्थायी रूपमा मेटिन्छन्; टिप्पणीहरूबाट नाम हटाइन्छ।"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "destructive",
							className: "mt-3",
							onClick: deleteAccount$1,
							children: "खाता स्थायी रूपमा मेटाउनुहोस्"
						})
					]
				})
			]
		})]
	}) });
};
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfilePage, {});
//#endregion
export { SplitComponent as component };
