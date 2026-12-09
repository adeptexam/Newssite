import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { B as ShieldCheck, C as Trash2, Dt as LoaderCircle, En as Check, Et as Lock, at as Pencil, et as Plus } from "../_libs/lucide-react.mjs";
import { a as normalize, i as MODULES, r as BASE_PERMISSIONS, t as ACTION_LABELS } from "./useAuth-aZMc60ul.mjs";
import { a as DialogHeader, c as DialogTitle, i as DialogFooter, n as DialogContent, t as Dialog } from "./dialog-B02hUz8C.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as confirmDialog } from "./ConfirmDialog-D3bylMCP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/RolePermissionsPanel-C7X-iITg.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BUILT_IN = [
	{
		key: "superadmin",
		label: "Super Admin"
	},
	{
		key: "admin",
		label: "Administrator"
	},
	{
		key: "editor",
		label: "Editor"
	},
	{
		key: "writer",
		label: "Writer"
	},
	{
		key: "reporter",
		label: "Reporter"
	},
	{
		key: "user",
		label: "Reader"
	}
];
function useCustomRoles() {
	return useQuery({
		queryKey: ["admin", "custom-roles"],
		queryFn: async () => {
			const { data, error } = await supabase.from("custom_roles").select("id,name,description,permissions").order("created_at");
			if (error) throw error;
			return data ?? [];
		}
	});
}
var Tick = ({ on, locked, onClick, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
	type: "button",
	disabled: locked || !onClick,
	onClick,
	"aria-pressed": on,
	"aria-label": label,
	className: `mx-auto grid h-7 w-7 place-items-center rounded-md border transition-colors ${on ? "border-accent bg-accent text-accent-foreground" : "border-border bg-background text-transparent hover:border-accent"} ${locked ? "cursor-not-allowed opacity-70" : ""}`,
	children: locked && on ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" })
});
var RolePermissionsPanel = ({ editable }) => {
	const qc = useQueryClient();
	const { data: custom = [] } = useCustomRoles();
	const { data: extras = {} } = useQuery({
		queryKey: ["admin", "role-permissions"],
		queryFn: async () => {
			const { data } = await supabase.from("role_permissions").select("role,permissions");
			return Object.fromEntries((data ?? []).map((r) => [r.role, r.permissions]));
		}
	});
	const [draft, setDraft] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => setDraft(Object.fromEntries(Object.entries(extras).map(([k, v]) => [k, normalize(v)]))), [extras]);
	const dirty = JSON.stringify(draft) !== JSON.stringify(Object.fromEntries(Object.entries(extras).map(([k, v]) => [k, normalize(v)])));
	const toggleExtra = (role, perm) => setDraft((d) => {
		const cur = d[role] ?? [];
		return {
			...d,
			[role]: cur.includes(perm) ? cur.filter((p) => p !== perm) : [...cur, perm]
		};
	});
	const saveMatrix = useMutation({
		mutationFn: async () => {
			const rows = [
				"editor",
				"writer",
				"reporter",
				"user"
			].map((role) => ({
				role,
				permissions: draft[role] ?? [],
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}));
			const { error } = await supabase.from("role_permissions").upsert(rows);
			if (error) throw error;
		},
		onSuccess: () => {
			toast.success("Permissions updated.");
			qc.invalidateQueries({ queryKey: ["admin", "role-permissions"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const [edit, setEdit] = (0, import_react.useState)(null);
	const saveRole = useMutation({
		mutationFn: async (r) => {
			const row = {
				name: r.name.trim(),
				description: r.description?.trim() || null,
				permissions: r.permissions ?? [],
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			};
			const { error } = r.id ? await supabase.from("custom_roles").update(row).eq("id", r.id) : await supabase.from("custom_roles").insert(row);
			if (error) throw error;
		},
		onSuccess: () => {
			toast.success("Custom role saved.");
			setEdit(null);
			qc.invalidateQueries({ queryKey: ["admin"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const delRole = useMutation({
		mutationFn: async (id) => {
			const { error } = await supabase.from("custom_roles").delete().eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => {
			toast.success("Role deleted.");
			qc.invalidateQueries({ queryKey: ["admin"] });
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ok-surface overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 border-b border-border p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "flex items-center gap-2 font-bold text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-accent" }), " Role Permissions"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 text-xs text-muted-foreground",
					children: editable ? "Select extra permissions. Locked base permissions cannot be removed." : "Only a Super Admin can change permissions."
				})] }), editable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						disabled: !dirty,
						onClick: () => setDraft(Object.fromEntries(Object.entries(extras).map(([k, v]) => [k, normalize(v)]))),
						className: "rounded-lg border border-border px-3 py-2 text-sm font-semibold disabled:opacity-40",
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						disabled: !dirty || saveMatrix.isPending,
						onClick: () => saveMatrix.mutate(),
						className: "inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-foreground disabled:opacity-40",
						children: [saveMatrix.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Save Permissions"]
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[640px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "text-left text-xs text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-4 py-2.5 font-semibold",
								children: "Permissions"
							}),
							BUILT_IN.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 text-center font-semibold",
								children: r.label
							}, r.key)),
							custom.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5 text-center font-semibold text-accent",
								children: r.name
							}, r.id))
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: MODULES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
						className: "bg-secondary/60",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 1 + BUILT_IN.length + custom.length,
							className: "px-4 py-2 text-xs font-bold uppercase tracking-wide text-accent",
							children: m.label
						})
					}), Object.entries(m.actions).map(([a, desc]) => {
						const key = `${m.key}.${a}`;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-2.5 text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mr-2 inline-block min-w-[58px] rounded-sm bg-accent/10 px-1.5 py-0.5 text-center text-[11px] font-semibold text-accent",
										children: ACTION_LABELS[a]
									}), desc]
								}),
								BUILT_IN.map((r) => {
									const base = BASE_PERMISSIONS[r.key].includes(key);
									const extra = (draft[r.key] ?? []).includes(key);
									const canEdit = editable && !base && [
										"editor",
										"writer",
										"reporter",
										"user"
									].includes(r.key);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tick, {
											on: base || extra,
											locked: base,
											label: `${r.label}: ${desc}`,
											onClick: canEdit ? () => toggleExtra(r.key, key) : void 0
										})
									}, r.key);
								}),
								custom.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tick, {
										on: normalize(r.permissions).includes(key),
										label: `${r.name}: ${desc}`
									})
								}, r.id))
							]
						}, key);
					})] }, m.key)) })]
				})
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ok-surface overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 border-b border-border p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-bold text-foreground",
					children: "Custom Roles"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 text-xs text-muted-foreground",
					children: "Create a named role with selected permissions, then assign it to users."
				})] }), editable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setEdit({
						name: "",
						description: "",
						permissions: []
					}),
					className: "inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add New Role"]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "divide-y divide-border",
				children: [custom.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center gap-3 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-[200px] flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold text-foreground",
							children: r.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								r.description || "—",
								" · ",
								r.permissions.length,
								" Permissions"
							]
						})]
					}), editable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setEdit({
							...r,
							permissions: normalize(r.permissions)
						}),
						className: "rounded-md p-2 text-muted-foreground hover:bg-secondary",
						"aria-label": "Edit",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: async () => await confirmDialog(`"${r.name}" Delete this role? It will also be removed from assigned users.`) && delRole.mutate(r.id),
						className: "rounded-md p-2 text-destructive hover:bg-destructive/10",
						"aria-label": "Remove",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
					})] })]
				}, r.id)), !custom.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "p-6 text-center text-sm text-muted-foreground",
					children: "No custom roles yet."
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!edit,
			onOpenChange: (o) => !o && setEdit(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-h-[90vh] max-w-2xl overflow-y-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: edit?.id ? "Edit Role" : "Add New Custom Role" }) }),
					edit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-semibold",
									children: "Role Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: edit.name ?? "",
									onChange: (e) => setEdit({
										...edit,
										name: e.target.value
									}),
									placeholder: "e.g. Ads Manager",
									className: "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-semibold",
									children: "Description"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: edit.description ?? "",
									onChange: (e) => setEdit({
										...edit,
										description: e.target.value
									}),
									className: "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
								className: "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
									className: "mb-2 text-sm font-semibold",
									children: ["Granted Permissions ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-normal text-muted-foreground",
										children: "(View, create, edit and delete by feature)"
									})]
								}), MODULES.map((m) => {
									const keys = Object.keys(m.actions).map((a) => `${m.key}.${a}`);
									const cur = edit.permissions ?? [];
									const all = keys.every((k) => cur.includes(k));
									const setPerms = (next) => setEdit({
										...edit,
										permissions: next
									});
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-border",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between border-b border-border bg-secondary/60 px-3 py-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-bold text-foreground",
												children: m.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setPerms(all ? cur.filter((k) => !keys.includes(k)) : [.../* @__PURE__ */ new Set([...cur, ...keys])]),
												className: "text-xs font-semibold text-accent hover:underline",
												children: all ? "Deselect All" : "Select All"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid gap-1 p-2 sm:grid-cols-2",
											children: Object.entries(m.actions).map(([a, desc]) => {
												const k = `${m.key}.${a}`;
												const on = cur.includes(k);
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 hover:bg-secondary",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "checkbox",
														checked: on,
														className: "mt-0.5 h-4 w-4 accent-[hsl(var(--accent))]",
														onChange: () => setPerms(on ? cur.filter((x) => x !== k) : [...cur, k])
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-sm leading-tight",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
															className: "font-semibold",
															children: ACTION_LABELS[a]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "block text-xs text-muted-foreground",
															children: desc
														})]
													})]
												}, k);
											})
										})]
									}, m.key);
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setEdit(null),
						className: "rounded-lg border border-border px-4 py-2 text-sm font-semibold",
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						disabled: !edit?.name?.trim() || saveRole.isPending,
						onClick: () => edit && saveRole.mutate(edit),
						className: "inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-foreground disabled:opacity-50",
						children: [saveRole.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Save Changes"]
					})] })
				]
			})
		})
	] });
};
//#endregion
export { useCustomRoles as n, RolePermissionsPanel as t };
