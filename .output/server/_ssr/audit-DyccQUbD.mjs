import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Gt as History } from "../_libs/lucide-react.mjs";
import { o as useAuth } from "./useAuth-aZMc60ul.mjs";
import { i as TableRowsSkeleton } from "./Skeletons-B3gX9oKz.mjs";
import { r as adminTimeAgo } from "./adminLanguage-C41suL37.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/audit-DyccQUbD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ENTITY_LABEL = {
	user_roles: "User Roles",
	user_custom_roles: "Custom Role Assignments",
	custom_roles: "Custom Roles",
	role_permissions: "Role Permissions",
	categories: "Category",
	site_settings: "Settings",
	ads: "Ads",
	posts: "Posts"
};
var ACTION_LABEL = {
	insert: "Created",
	update: "Updated",
	delete: "Deleted."
};
/** Who changed roles, settings, categories and ads — admins only. */
var AdminAudit = () => {
	const { isAdmin } = useAuth();
	const [entity, setEntity] = (0, import_react.useState)("all");
	const { data = [], isLoading } = useQuery({
		queryKey: ["admin", "audit"],
		enabled: isAdmin,
		queryFn: async () => {
			const { data, error } = await supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(300);
			if (error) throw error;
			return data ?? [];
		}
	});
	const userIds = (0, import_react.useMemo)(() => [...new Set(data.map((r) => r.user_id).filter(Boolean))], [data]);
	const { data: names = {} } = useQuery({
		queryKey: [
			"admin",
			"audit-names",
			userIds
		],
		enabled: userIds.length > 0,
		queryFn: async () => {
			const { data } = await supabase.from("profiles").select("id,full_name,email").in("id", userIds);
			return Object.fromEntries((data ?? []).map((p) => [p.id, p.full_name || p.email || "—"]));
		}
	});
	const rows = entity === "all" ? data : data.filter((r) => r.entity_type === entity);
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-muted-foreground",
		children: "This page is available to administrators only."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex flex-wrap items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "flex items-center gap-2 text-2xl font-extrabold text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-6 w-6" }), " Activity Log"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Records of role, setting, category and ad changes, and post deletions."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				value: entity,
				onChange: (e) => setEntity(e.target.value),
				className: "rounded-lg border border-border bg-background px-3 py-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "all",
					children: "All"
				}), Object.entries(ENTITY_LABEL).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: k,
					children: v
				}, k))]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-x-auto rounded-lg border border-border bg-card",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "bg-muted/60 text-left text-xs text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "Time"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "User"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "Action"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "Details"
						})
					] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
					isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRowsSkeleton, { cols: 4 }),
					!isLoading && !rows.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 4,
						className: "p-6 text-center text-muted-foreground",
						children: "No activity yet."
					}) }),
					rows.map((r) => {
						const d = r.details ?? {};
						const summary = String(d["name"] ?? d["name_np"] ?? d["title"] ?? d["key"] ?? d["role"] ?? d["slot"] ?? "");
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "whitespace-nowrap p-3 text-muted-foreground",
									title: new Date(r.created_at).toLocaleString(),
									children: adminTimeAgo(r.created_at)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 font-medium",
									children: r.user_id ? names[r.user_id] ?? "…" : "System"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "p-3",
									children: [
										ENTITY_LABEL[r.entity_type] ?? r.entity_type,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: ACTION_LABEL[r.action] ?? r.action
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "max-w-xs truncate p-3 text-muted-foreground",
									children: summary
								})
							]
						}, r.id);
					})
				] })]
			})
		})]
	});
};
var SplitComponent = AdminAudit;
//#endregion
export { SplitComponent as component };
