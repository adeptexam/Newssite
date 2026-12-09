import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Bt as Image, C as Trash2, Dt as LoaderCircle, Gn as ArrowDown, Un as ArrowLeft, W as Search, an as Eye, at as Pencil, en as Film, et as Plus, fn as Copy, kn as Camera, zn as ArrowUp } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as youtubeId } from "./editorBlocks-Cp9nVSmv.mjs";
import { n as confirmDialog } from "./ConfirmDialog-D3bylMCP.mjs";
import { t as FeaturedImageField } from "./FeaturedImageField-BLdcZjcC.mjs";
import { t as VideoField } from "./VideoField-Ef5WFWWP.mjs";
import { t as Input } from "./input-twCowLGR.mjs";
import { i as useWebStories, n as WebStoryViewer, r as slideHasMedia } from "./WebStoriesSection-CaWAH3qr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/web-stories-DchShZk7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var empty = {
	title: "",
	category: "",
	cover_image: "",
	status: "draft",
	sort_order: 0,
	slides: [{
		image: "",
		caption: ""
	}]
};
var CAPTION_MAX = 220;
/** Web Stories manager: list with tabs/search/duplicate, and a slide editor beside a live phone preview. */
function AdminWebStories() {
	const { data: stories = [], isLoading } = useWebStories(true);
	const qc = useQueryClient();
	const [draft, setDraft] = (0, import_react.useState)(null);
	const [active, setActive] = (0, import_react.useState)(0);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [tab, setTab] = (0, import_react.useState)("all");
	const [q, setQ] = (0, import_react.useState)("");
	const [modes, setModes] = (0, import_react.useState)({});
	const [preview, setPreview] = (0, import_react.useState)(null);
	const refresh = () => qc.invalidateQueries({ queryKey: ["web-stories"] });
	const visible = (0, import_react.useMemo)(() => stories.filter((s) => tab === "all" || s.status === tab).filter((s) => !q.trim() || `${s.title} ${s.category ?? ""}`.toLowerCase().includes(q.trim().toLowerCase())), [
		stories,
		tab,
		q
	]);
	const count = (k) => stories.filter((s) => s.status === k).length;
	const open = (d) => {
		setDraft(d);
		setActive(0);
		setModes({});
	};
	const edit = (s) => open({
		id: s.id,
		title: s.title,
		category: s.category ?? "",
		cover_image: s.cover_image ?? "",
		status: s.status,
		sort_order: s.sort_order,
		slides: s.slides.length ? s.slides : [{
			image: "",
			caption: ""
		}]
	});
	const save = async (status) => {
		if (!draft) return;
		const slides = draft.slides.filter(slideHasMedia).map((s) => ({
			...s,
			video: s.video || void 0
		}));
		if (!draft.title.trim()) {
			toast.error("Title is required");
			return;
		}
		if (!slides.length) {
			toast.error("Add at least one slide with a photo or video");
			return;
		}
		if (!draft.cover_image && !slides.some((s) => s.image)) {
			toast.error("Add a cover photo (used on the homepage card for video stories)");
			return;
		}
		if (slides.some((s) => s.link && !/^https?:\/\//i.test(s.link) && !s.link.startsWith("/"))) {
			toast.error("Slide links must start with https:// or /");
			return;
		}
		setSaving(true);
		const { data: u } = await supabase.auth.getUser();
		const row = {
			title: draft.title.trim(),
			category: draft.category || null,
			cover_image: draft.cover_image || slides.find((s) => s.image)?.image || "",
			status: status ?? draft.status,
			sort_order: draft.sort_order,
			slides
		};
		const { error } = draft.id ? await supabase.from("web_stories").update(row).eq("id", draft.id) : await supabase.from("web_stories").insert({
			...row,
			author_id: u.user?.id ?? null
		});
		setSaving(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(row.status === "published" ? "Web story published" : "Web story saved as draft");
		setDraft(null);
		refresh();
	};
	const duplicate = async (s) => {
		const { data: u } = await supabase.auth.getUser();
		const { error } = await supabase.from("web_stories").insert({
			title: `${s.title} (प्रतिलिपि)`,
			category: s.category,
			cover_image: s.cover_image,
			slides: s.slides,
			status: "draft",
			sort_order: stories.length + 1,
			author_id: u.user?.id ?? null
		});
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Copy created as a draft");
		refresh();
	};
	const toggleStatus = async (s) => {
		const status = s.status === "published" ? "draft" : "published";
		const { error } = await supabase.from("web_stories").update({ status }).eq("id", s.id);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(status === "published" ? "Published" : "Moved to draft");
		refresh();
	};
	const remove = async (id) => {
		if (!await confirmDialog("Delete this web story permanently?", {
			title: "Delete story?",
			confirmLabel: "Delete",
			destructive: true
		})) return;
		const { error } = await supabase.from("web_stories").delete().eq("id", id);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Deleted");
		refresh();
	};
	const setSlide = (i, patch) => setDraft((d) => d && {
		...d,
		slides: d.slides.map((s, j) => j === i ? {
			...s,
			...patch
		} : s)
	});
	const moveSlide = (i, dir) => setDraft((d) => {
		if (!d) return d;
		const n = i + dir;
		if (n < 0 || n >= d.slides.length) return d;
		const s = [...d.slides];
		[s[i], s[n]] = [s[n], s[i]];
		setActive(n);
		return {
			...d,
			slides: s
		};
	});
	if (draft) {
		const slide = draft.slides[active] ?? draft.slides[0];
		const mode = modes[active] ?? (slide?.video ? "video" : "photo");
		const previewVideo = slide?.video && !youtubeId(slide.video) ? slide.video : null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setDraft(null),
							className: "inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-primary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " All Stories"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-extrabold text-foreground",
							children: draft.id ? "Edit Story" : "New Story"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								disabled: !draft.slides.some(slideHasMedia),
								onClick: () => setPreview({
									title: draft.title || "शीर्षक",
									category: draft.category || null,
									cover_image: draft.cover_image || null,
									slides: draft.slides.filter(slideHasMedia)
								}),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" }), " Play Preview"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => save("draft"),
								disabled: saving || busy,
								children: "Save Draft"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => save("published"),
								disabled: saving || busy,
								children: [saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Publish"]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "grid gap-4 rounded-lg border border-border bg-card p-4 md:grid-cols-[1fr_1fr_120px]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-bold md:col-span-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mr-2 inline-grid h-5 w-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground",
											children: "1"
										}), "Story details"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 text-sm font-medium",
										children: ["Title (Nepali)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: draft.title,
											maxLength: 120,
											onChange: (e) => setDraft({
												...draft,
												title: e.target.value
											}),
											placeholder: "शीर्षक"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 text-sm font-medium",
										children: ["Category label", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: draft.category,
											maxLength: 40,
											onChange: (e) => setDraft({
												...draft,
												category: e.target.value
											}),
											placeholder: "जीवनशैली"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 text-sm font-medium",
										children: ["Order", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											value: draft.sort_order,
											onChange: (e) => setDraft({
												...draft,
												sort_order: Number(e.target.value)
											})
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-lg border border-border bg-card p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-3 flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm font-bold",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "mr-2 inline-grid h-5 w-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground",
													children: "2"
												}),
												"Slides (",
												draft.slides.length,
												") ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-normal text-muted-foreground",
													children: "— click a slide to edit it"
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => {
												setDraft({
													...draft,
													slides: [...draft.slides, {
														image: "",
														caption: ""
													}]
												});
												setActive(draft.slides.length);
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add Slide"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex gap-2 overflow-x-auto pb-2",
										role: "tablist",
										"aria-label": "Slides",
										children: draft.slides.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											role: "tab",
											"aria-selected": active === i,
											onClick: () => setActive(i),
											className: `relative h-24 w-16 shrink-0 overflow-hidden rounded-md border-2 bg-muted ${active === i ? "border-accent" : "border-transparent"}`,
											children: [
												s.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: s.image,
													alt: "",
													className: "h-full w-full object-cover"
												}) : s.video ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "mx-auto h-5 w-5 text-muted-foreground" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "mx-auto h-5 w-5 text-muted-foreground" }),
												s.video && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "absolute bottom-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-foreground/75 text-background",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "h-3 w-3" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "absolute left-1 top-1 rounded-sm bg-foreground/70 px-1 text-[10px] font-bold text-background",
													children: i + 1
												})
											]
										}, i))
									}),
									slide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 grid gap-4 md:grid-cols-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs font-semibold text-muted-foreground",
													children: [
														"Slide ",
														active + 1,
														" media"
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "inline-flex rounded-lg bg-secondary p-1",
													role: "tablist",
													"aria-label": "Slide media type",
													children: [[
														"photo",
														"Photo",
														Camera
													], [
														"video",
														"Video",
														Film
													]].map(([k, l, Icon]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														role: "tab",
														"aria-selected": mode === k,
														onClick: () => setModes((m) => ({
															...m,
															[active]: k
														})),
														className: `inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold ${mode === k ? "bg-card text-primary shadow-xs" : "text-muted-foreground"}`,
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-3.5 w-3.5" }),
															" ",
															l
														]
													}, k))
												})]
											}), mode === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoField, {
												value: slide.video ?? "",
												poster: slide.image || void 0,
												onChange: (v) => setSlide(active, { video: v }),
												hint: "Upload MP4/WebM, pick from the library, or paste a YouTube link. The slide moves on when the video ends."
											}, `v${active}`), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
												className: "rounded-md border border-border p-2 text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
													className: "cursor-pointer font-semibold text-muted-foreground",
													children: "Poster photo (optional — shown before the video plays)"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mt-2",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeaturedImageField, {
														value: slide.image,
														onChange: (v) => setSlide(active, { image: v }),
														onBusyChange: setBusy
													}, `p${active}`)
												})]
											})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeaturedImageField, {
												value: slide.image,
												onChange: (v) => setSlide(active, { image: v }),
												onBusyChange: setBusy
											}, `i${active}`), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground",
												children: ["Portrait (9:16) photos look best.", slide.video && " This slide also has a video — it plays instead of the photo."]
											})] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "block text-xs font-semibold text-muted-foreground",
													children: [
														"Caption (Nepali)",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
															className: "mt-1 min-h-28 w-full rounded-md border border-input bg-background p-2 text-sm text-foreground",
															maxLength: CAPTION_MAX,
															value: slide.caption ?? "",
															onChange: (e) => setSlide(active, { caption: e.target.value })
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "block text-right",
															children: [
																(slide.caption ?? "").length,
																"/",
																CAPTION_MAX
															]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "block text-xs font-semibold text-muted-foreground",
													children: ["Read-more link (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														className: "mt-1",
														placeholder: "/post/… or https://…",
														value: slide.link ?? "",
														onChange: (e) => setSlide(active, { link: e.target.value })
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
															variant: "outline",
															size: "sm",
															onClick: () => moveSlide(active, -1),
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "h-4 w-4" }), " Earlier"]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
															variant: "outline",
															size: "sm",
															onClick: () => moveSlide(active, 1),
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "h-4 w-4" }), " Later"]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
															variant: "outline",
															size: "sm",
															onClick: () => {
																setDraft({
																	...draft,
																	slides: [
																		...draft.slides.slice(0, active + 1),
																		{ ...slide },
																		...draft.slides.slice(active + 1)
																	]
																});
																setActive(active + 1);
															},
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" }), " Duplicate"]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
															variant: "outline",
															size: "sm",
															className: "text-destructive",
															disabled: draft.slides.length === 1,
															onClick: () => {
																setDraft({
																	...draft,
																	slides: draft.slides.filter((_, j) => j !== active)
																});
																setActive(Math.max(0, active - 1));
															},
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" }), " Remove"]
														})
													]
												})
											]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-lg border border-border bg-card p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mb-2 text-sm font-bold",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mr-2 inline-grid h-5 w-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground",
											children: "3"
										}),
										"Cover image ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-normal text-muted-foreground",
											children: "(optional — first slide is used if empty)"
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeaturedImageField, {
									value: draft.cover_image,
									onChange: (v) => setDraft({
										...draft,
										cover_image: v
									}),
									onBusyChange: setBusy
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "xl:sticky xl:top-20 xl:self-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
							children: "Live preview"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto w-[280px] rounded-[2rem] border-8 border-foreground/85 bg-foreground/85 shadow-card",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative aspect-[9/16] overflow-hidden rounded-[1.4rem] bg-muted",
								children: [
									previewVideo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
										src: previewVideo,
										poster: slide?.image || void 0,
										muted: true,
										autoPlay: true,
										loop: true,
										playsInline: true,
										className: "absolute inset-0 h-full w-full object-cover"
									}, previewVideo) : slide?.video ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "absolute inset-0 grid place-items-center bg-foreground text-background",
										children: [slide.image && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: slide.image,
											alt: "",
											className: "absolute inset-0 h-full w-full object-cover opacity-60"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "relative inline-flex items-center gap-1 text-xs font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "h-4 w-4" }), " YouTube video"]
										})]
									}) : slide?.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: slide.image,
										alt: "",
										className: "absolute inset-0 h-full w-full object-cover"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid h-full place-items-center text-xs text-muted-foreground",
										children: "Add a photo or video"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute inset-x-2 top-2 flex gap-1",
										children: draft.slides.map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-0.5 flex-1 rounded-full ${i <= active ? "bg-background" : "bg-background/40"}` }, i))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/85 to-transparent p-4 pt-16 text-background",
										children: [
											draft.category && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-sm bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-foreground",
												children: draft.category
											}),
											active === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1.5 font-noto text-lg font-bold leading-tight",
												children: draft.title || "शीर्षक"
											}),
											slide?.caption && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1.5 text-xs leading-relaxed",
												children: slide.caption
											}),
											slide?.link && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "mt-2 inline-block rounded-full bg-background px-3 py-1 text-[11px] font-bold text-foreground",
												children: "थप पढ्नुहोस्"
											})
										]
									})
								]
							})
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WebStoryViewer, {
					stories: preview ? [preview] : [],
					open: preview ? 0 : null,
					setOpen: (i) => i === null && setPreview(null)
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-extrabold text-foreground",
					children: "Web Stories"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Tap-through photo and video stories shown in the homepage “वेबस्टोरिज” row."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => open({
						...empty,
						sort_order: stories.length + 1
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add New Story"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex gap-1 text-sm",
					"aria-label": "Story status",
					children: [
						[
							"all",
							"All",
							stories.length
						],
						[
							"published",
							"Published",
							count("published")
						],
						[
							"draft",
							"Draft",
							count("draft")
						]
					].map(([k, l, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setTab(k),
						className: `rounded-md px-3 py-1.5 font-semibold ${tab === k ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`,
						children: [
							l,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "opacity-70",
								children: [
									"(",
									n,
									")"
								]
							})
						]
					}, k))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "relative w-full sm:w-64",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: q,
						onChange: (e) => setQ(e.target.value),
						placeholder: "Search stories",
						"aria-label": "Search stories",
						className: "pl-9"
					})]
				})]
			}),
			isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid place-items-center py-16",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" })
			}) : visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground",
				children: "No web stories here yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
				children: visible.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "group overflow-hidden rounded-lg border border-border bg-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setPreview(s),
						className: "relative block aspect-[9/14] w-full bg-muted",
						"aria-label": `Preview ${s.title}`,
						children: [
							s.cover_image && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: s.cover_image,
								alt: "",
								className: "h-full w-full object-cover",
								loading: "lazy"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `absolute left-2 top-2 rounded-sm px-2 py-0.5 text-[11px] font-bold ${s.status === "published" ? "bg-accent text-accent-foreground" : "bg-background text-muted-foreground"}`,
								children: s.status === "published" ? "Published" : "Draft"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "absolute right-2 top-2 rounded-sm bg-foreground/70 px-1.5 text-[11px] font-bold text-background",
								children: [s.slides.length, " slides"]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "line-clamp-2 text-sm font-bold text-foreground",
								children: s.title
							}),
							s.category && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: s.category
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex flex-wrap gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "icon",
										className: "h-8 w-8",
										"aria-label": "Edit",
										title: "Edit",
										onClick: () => edit(s),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "icon",
										className: "h-8 w-8",
										"aria-label": "Duplicate",
										title: "Duplicate",
										onClick: () => duplicate(s),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "icon",
										className: "h-8 w-8",
										"aria-label": "Preview story",
										title: "Preview",
										onClick: () => setPreview(s),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "icon",
										className: "h-8 w-8 text-destructive",
										"aria-label": "Delete",
										title: "Delete",
										onClick: () => remove(s.id),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								className: "mt-1 w-full",
								onClick: () => toggleStatus(s),
								children: s.status === "published" ? "Unpublish" : "Publish"
							})
						]
					})]
				}, s.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WebStoryViewer, {
				stories: preview ? [preview] : [],
				open: preview ? 0 : null,
				setOpen: (i) => i === null && setPreview(null)
			})
		]
	});
}
var SplitComponent = AdminWebStories;
//#endregion
export { SplitComponent as component };
