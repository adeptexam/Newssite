import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { Dt as LoaderCircle, Gt as History, Un as ArrowLeft } from "../_libs/lucide-react.mjs";
import { n as adminNumber, r as adminTimeAgo } from "./adminLanguage-C41suL37.mjs";
import { n as useCommentHistory } from "./useAdminComments-C-GAIjoQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/history-BwKKMp1K.js
var import_jsx_runtime = require_jsx_runtime();
var LABEL = {
	approved: "Approved",
	rejected: "Rejected",
	pending: "Moved to Pending"
};
var TONE = {
	approved: "bg-accent/10 text-accent",
	rejected: "bg-destructive/10 text-destructive",
	pending: "bg-secondary text-muted-foreground"
};
var AdminCommentHistory = () => {
	const { data: rows = [], isLoading } = useCommentHistory();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
				to: "/admin/comments",
				className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-semibold text-muted-foreground hover:text-accent hover:border-accent",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), " Comments"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-sm text-muted-foreground",
				children: [
					"Total ",
					adminNumber(rows.length),
					" actions"
				]
			})]
		}), isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid place-items-center py-20",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-6 h-6 animate-spin text-accent" })
		}) : !rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border border-border bg-card p-12 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-8 h-8 mx-auto text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted-foreground",
				children: "No moderation activity yet."
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-x-auto rounded-xl border border-border bg-card",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full min-w-[720px] text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3 text-left font-bold",
							children: "Reader"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3 text-left font-bold",
							children: "Comments"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3 text-left font-bold",
							children: "Posts"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3 text-left font-bold",
							children: "actions"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3 text-left font-bold",
							children: "Date"
						})
					] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-t border-border align-top",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: "px-4 py-3 font-semibold text-foreground whitespace-nowrap",
							children: [c.author_name, c.is_staff_reply && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-1.5 rounded-sm bg-accent/10 px-1.5 py-0.5 text-[10px] font-semibold text-accent",
								children: "Editor"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-4 py-3 max-w-[320px] text-foreground/90",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "line-clamp-2",
								children: c.body
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-4 py-3 max-w-[220px]",
							children: c.posts?.slug ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
								to: `/post/${c.posts.slug}`,
								className: "text-accent hover:underline line-clamp-2",
								children: c.posts.title
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "—"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-4 py-3 whitespace-nowrap",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `rounded-sm px-2 py-0.5 text-xs font-semibold ${TONE[c.status]}`,
								children: LABEL[c.status]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-4 py-3 whitespace-nowrap text-muted-foreground",
							children: adminTimeAgo(c.moderated_at ?? c.created_at)
						})
					]
				}, c.id)) })]
			})
		})]
	});
};
var SplitComponent = AdminCommentHistory;
//#endregion
export { SplitComponent as component };
