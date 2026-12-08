import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { C as Trash2, Dt as LoaderCircle, En as Check, Gt as History, J as Reply, W as Search, dn as CornerDownRight, gt as MessageSquare, q as RotateCcw, r as X } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-B4q0NYSV.mjs";
import { n as confirmDialog } from "./ConfirmDialog-D3bylMCP.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as adminNumber, r as adminTimeAgo } from "./adminLanguage-C41suL37.mjs";
import { a as useReplyToComment, i as useRemoveComment, r as useModerateComment, t as useAdminComments } from "./useAdminComments-C-GAIjoQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/comments-6mI5hztX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FILTERS = [
	{
		key: "all",
		label: "All"
	},
	{
		key: "pending",
		label: "Pending"
	},
	{
		key: "approved",
		label: "Approved"
	},
	{
		key: "rejected",
		label: "Rejected"
	},
	{
		key: "trash",
		label: "Trash"
	}
];
var PAGE_SIZE = 20;
var field = "rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20";
var pill = {
	approved: "bg-accent/10 text-accent",
	rejected: "bg-destructive/10 text-destructive",
	pending: "bg-secondary text-foreground",
	trash: "bg-muted text-muted-foreground line-through"
};
/** WordPress-style comment moderation: numbered table, filters, bulk actions and inline replies. */
var AdminComments = () => {
	const { user } = useAuth();
	const { data: comments = [], isLoading } = useAdminComments();
	const moderate = useModerateComment();
	const remove = useRemoveComment();
	const reply = useReplyToComment();
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [q, setQ] = (0, import_react.useState)("");
	const [postFilter, setPostFilter] = (0, import_react.useState)("");
	const [range, setRange] = (0, import_react.useState)("all");
	const [sort, setSort] = (0, import_react.useState)("new");
	const [page, setPage] = (0, import_react.useState)(1);
	const [selected, setSelected] = (0, import_react.useState)([]);
	const [replyTo, setReplyTo] = (0, import_react.useState)(null);
	const [replyBody, setReplyBody] = (0, import_react.useState)("");
	const top = (0, import_react.useMemo)(() => comments.filter((c) => !c.parent_id), [comments]);
	const counts = (0, import_react.useMemo)(() => ({
		all: top.filter((c) => c.status !== "trash").length,
		pending: top.filter((c) => c.status === "pending").length,
		approved: top.filter((c) => c.status === "approved").length,
		rejected: top.filter((c) => c.status === "rejected").length,
		trash: top.filter((c) => c.status === "trash").length
	}), [top]);
	const repliesOf = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		comments.forEach((c) => {
			if (c.parent_id) map.set(c.parent_id, [...map.get(c.parent_id) ?? [], c]);
		});
		return map;
	}, [comments]);
	const posts = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		top.forEach((c) => {
			if (c.posts?.title) m.set(c.post_id, c.posts.title);
		});
		return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
	}, [top]);
	const filtered = (0, import_react.useMemo)(() => {
		const since = range === "all" ? 0 : Date.now() - Number(range) * 864e5;
		const term = q.trim().toLowerCase();
		return top.filter((c) => filter === "all" ? c.status !== "trash" : c.status === filter).filter((c) => !postFilter || c.post_id === postFilter).filter((c) => !since || new Date(c.created_at).getTime() >= since).filter((c) => !term || `${c.author_name} ${c.body} ${c.posts?.title ?? ""}`.toLowerCase().includes(term)).sort((a, b) => sort === "new" ? b.created_at.localeCompare(a.created_at) : a.created_at.localeCompare(b.created_at));
	}, [
		top,
		filter,
		postFilter,
		range,
		q,
		sort
	]);
	const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
	const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
	(0, import_react.useEffect)(() => {
		setPage(1);
		setSelected([]);
	}, [
		filter,
		postFilter,
		range,
		q,
		sort
	]);
	const setStatus = (ids, status, msg) => Promise.all(ids.map((id) => moderate.mutateAsync({
		id,
		status
	}))).then(() => {
		toast.success(msg);
		setSelected([]);
	}).catch(() => toast.error("Unable to update some comments."));
	const deleteForever = async (ids) => {
		if (!await confirmDialog(`Permanently delete ${ids.length} comment(s)? This can't be undone.`, {
			title: "Delete permanently?",
			confirmLabel: "Delete",
			destructive: true
		})) return;
		await Promise.all(ids.map((id) => remove.mutateAsync(id))).then(() => toast.success("Deleted.")).catch(() => toast.error("Unable to delete."));
		setSelected([]);
	};
	const sendReply = async (c) => {
		if (!user || !replyBody.trim()) return;
		try {
			await reply.mutateAsync({
				postId: c.post_id,
				parentId: c.id,
				body: replyBody.trim(),
				authorName: user.user_metadata?.["full_name"] || user.email?.split("@")[0] || "सम्पादक",
				userId: user.id
			});
			if (c.status === "pending") await moderate.mutateAsync({
				id: c.id,
				status: "approved"
			});
			setReplyBody("");
			setReplyTo(null);
			toast.success("Reply published.");
		} catch {
			toast.error("Unable to send the reply.");
		}
	};
	const act = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-extrabold text-foreground",
					children: "Comments"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Review, approve and reply to reader comments."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
					to: "/admin/comments/history",
					className: "inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-muted-foreground hover:border-accent hover:text-accent",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4" }), " History"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [
					"pending",
					"approved",
					"rejected",
					"trash"
				].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setFilter(k),
					className: `rounded-lg border bg-card p-4 text-left transition-colors hover:border-accent ${filter === k ? "border-accent ring-2 ring-accent/20" : "border-border"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-2xl font-extrabold text-foreground",
						children: adminNumber(counts[k])
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold text-muted-foreground",
						children: FILTERS.find((f) => f.key === k)?.label
					})]
				}, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 rounded-lg border border-border bg-card p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex flex-wrap gap-1 text-sm",
					"aria-label": "Comment status",
					children: FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setFilter(f.key),
						className: `rounded-md px-3 py-1.5 font-semibold ${filter === f.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`,
						children: [
							f.label,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "opacity-70",
								children: [
									"(",
									adminNumber(counts[f.key]),
									")"
								]
							})
						]
					}, f.key))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_220px_150px_150px]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: q,
								onChange: (e) => setQ(e.target.value),
								placeholder: "Search name, comment or post",
								"aria-label": "Search comments",
								className: `${field} w-full pl-9`
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Filter by post",
							value: postFilter,
							onChange: (e) => setPostFilter(e.target.value),
							className: field,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "All posts"
							}), posts.map(([id, t]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: id,
								children: t.slice(0, 60)
							}, id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Filter by date",
							value: range,
							onChange: (e) => setRange(e.target.value),
							className: field,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "all",
									children: "Any time"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "1",
									children: "Last 24 hours"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "7",
									children: "Last 7 days"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "30",
									children: "Last 30 days"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Sort",
							value: sort,
							onChange: (e) => setSort(e.target.value),
							className: field,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "new",
								children: "Newest first"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "old",
								children: "Oldest first"
							})]
						})
					]
				})]
			}),
			selected.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 rounded-md border border-border bg-secondary/50 px-3 py-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [selected.length, " selected"] }), filter === "trash" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => setStatus(selected, "pending", "Restored."),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), " Restore"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "destructive",
					onClick: () => deleteForever(selected),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" }), " Delete Permanently"]
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						onClick: () => setStatus(selected, "approved", "Approved."),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), " Approve"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => setStatus(selected, "rejected", "Rejected."),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" }), " Reject"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => setStatus(selected, "trash", "Moved to Trash."),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" }), " Trash"]
					})
				] })]
			}),
			isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid place-items-center py-20",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin text-accent" })
			}) : !filtered.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-border bg-card p-12 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "mx-auto h-8 w-8 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted-foreground",
					children: "No comments found."
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-lg border border-border bg-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[860px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-secondary/60 text-left text-xs uppercase tracking-wide text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "w-10 px-3 py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									"aria-label": "Select all on this page",
									checked: rows.length > 0 && rows.every((r) => selected.includes(r.id)),
									onChange: (e) => setSelected(e.target.checked ? rows.map((r) => r.id) : [])
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "w-12 px-3 py-3",
								children: "SN"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "w-56 px-3 py-3",
								children: "Post Title"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-3",
								children: "Comment"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "w-28 px-3 py-3",
								children: "Status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "w-[300px] px-3 py-3 text-right",
								children: "Actions"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-border",
						children: rows.map((c, i) => {
							const replies = repliesOf.get(c.id) ?? [];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: `align-top hover:bg-muted/40 ${c.status === "pending" ? "bg-secondary/30" : ""}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											"aria-label": `Select comment by ${c.author_name}`,
											checked: selected.includes(c.id),
											onChange: (e) => setSelected((s) => e.target.checked ? [...s, c.id] : s.filter((x) => x !== c.id))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-3 font-semibold text-muted-foreground",
										children: (page - 1) * PAGE_SIZE + i + 1
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-3",
										children: c.posts?.slug ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
											to: `/post/${c.posts.slug}`,
											target: "_blank",
											className: "line-clamp-2 font-semibold text-accent hover:underline",
											children: c.posts.title
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "—"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "px-3 py-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
													className: "text-foreground",
													children: c.author_name
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-muted-foreground",
													children: [
														"· ",
														adminTimeAgo(c.created_at),
														replies.length > 0 && ` · ${replies.length} repl${replies.length > 1 ? "ies" : "y"}`
													]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 whitespace-pre-line break-words leading-relaxed text-foreground",
											children: c.body
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `rounded-sm px-2 py-0.5 text-xs font-semibold capitalize ${pill[c.status]}`,
											children: c.status
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap justify-end gap-1",
											children: [
												c.status !== "approved" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => setStatus([c.id], "approved", "Comment approved."),
													className: `${act} bg-accent text-accent-foreground hover:bg-accent/90`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), " Approve"]
												}),
												c.status !== "rejected" && c.status !== "trash" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => setStatus([c.id], "rejected", "Comment rejected."),
													className: `${act} border border-border hover:border-accent hover:text-accent`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" }), " Reject"]
												}),
												c.status !== "trash" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => {
														setReplyTo(replyTo === c.id ? null : c.id);
														setReplyBody("");
													},
													className: `${act} border border-border hover:border-accent hover:text-accent`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reply, { className: "h-3.5 w-3.5" }), " Reply"]
												}),
												c.status !== "trash" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => setStatus([c.id], "trash", "Moved to Trash."),
													className: `${act} border border-border text-destructive hover:border-destructive`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" }), " Trash"]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => deleteForever([c.id]),
													className: `${act} border border-border text-destructive hover:border-destructive`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" }), " Delete"]
												})
											]
										})
									})
								]
							}), (replies.length > 0 || replyTo === c.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									colSpan: 4,
									className: "px-3 pb-4",
									children: [replies.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 flex items-start gap-2 rounded-md border border-border bg-secondary/40 p-3 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CornerDownRight, { className: "mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0 flex-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: r.author_name }),
														r.is_staff_reply && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "ml-1.5 rounded-sm bg-accent/10 px-1.5 py-0.5 font-semibold text-accent",
															children: "Editor"
														}),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-muted-foreground",
															children: ["· ", adminTimeAgo(r.created_at)]
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 whitespace-pre-line",
													children: r.body
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: async () => {
													if (await confirmDialog("Permanently delete this reply?")) remove.mutate(r.id, { onSuccess: () => toast.success("Deleted.") });
												},
												className: "text-muted-foreground hover:text-destructive",
												"aria-label": "Delete reply",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
											})
										]
									}, r.id)), replyTo === c.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											autoFocus: true,
											value: replyBody,
											onChange: (e) => setReplyBody(e.target.value),
											rows: 3,
											maxLength: 1e3,
											placeholder: "Write an editorial reply…",
											"aria-label": "Reply",
											className: "w-full resize-y rounded-lg border border-input bg-background p-3 text-sm outline-hidden focus:ring-2 focus:ring-ring"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 flex justify-end gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												onClick: () => setReplyTo(null),
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												onClick: () => sendReply(c),
												disabled: !replyBody.trim() || reply.isPending,
												children: c.status === "pending" ? "Approve & Reply" : "Reply"
											})]
										})]
									})]
								})
							] })] }, c.id);
						})
					})]
				})
			}),
			pages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between text-sm text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					filtered.length,
					" comments · page ",
					page,
					" of ",
					pages
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						disabled: page === 1,
						onClick: () => setPage((p) => p - 1),
						children: "Previous"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						disabled: page === pages,
						onClick: () => setPage((p) => p + 1),
						children: "Next"
					})]
				})]
			})
		]
	});
};
var SplitComponent = AdminComments;
//#endregion
export { SplitComponent as component };
