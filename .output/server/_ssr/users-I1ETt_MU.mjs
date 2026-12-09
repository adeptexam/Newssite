import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { C as Trash2, Dt as LoaderCircle, K as Save, Lt as KeyRound, W as Search, at as Pencil, f as UserPlus, l as Users, p as UserRoundCog, q as RotateCcw, vn as CircleX } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-aZMc60ul.mjs";
import { i as TableRowsSkeleton } from "./Skeletons-B3gX9oKz.mjs";
import { a as DialogHeader, c as DialogTitle, i as DialogFooter, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-B02hUz8C.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { n as confirmDialog } from "./ConfirmDialog-D3bylMCP.mjs";
import { n as adminNumber } from "./adminLanguage-C41suL37.mjs";
import { t as createSsrRpc } from "./createSsrRpc-BTJLJkqA.mjs";
import { t as invokeServerFn } from "./invokeServerFn-DtDg8jL-.mjs";
import { a as SheetTitle, i as SheetHeader, n as SheetContent, r as SheetDescription, t as Sheet } from "./sheet-B6KxOgj9.mjs";
import { n as useCustomRoles } from "./RolePermissionsPanel-C7X-iITg.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/users-I1ETt_MU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var manageUserFn = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(createSsrRpc("91c8de78ab25542368df8daa7b49b631dab7a622c6afff81578a0164f52826cf"));
var RECIPIENTS = [
	"superadmin",
	"admin",
	"editor",
	"writer",
	"reporter"
];
var ADMINS = ["admin", "superadmin"];
/** WordPress-style delete: every post owned by the user is attributed to another staff account first. */
var DeleteUserDialog = ({ user, users, defaultOwner, pending, onClose, onConfirm }) => {
	const candidates = users.filter((u) => u.id !== user?.id && !u.trashed && RECIPIENTS.includes(u.role));
	const [owner, setOwner] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (user) setOwner(candidates.find((c) => c.id === defaultOwner && ADMINS.includes(c.role))?.id ?? candidates.find((c) => c.role === "admin")?.id ?? candidates.find((c) => ADMINS.includes(c.role))?.id ?? candidates[0]?.id ?? "");
	}, [user?.id]);
	const { data: count, isLoading } = useQuery({
		queryKey: [
			"admin",
			"user-post-count",
			user?.id
		],
		enabled: !!user,
		queryFn: async () => {
			const { count, error } = await supabase.from("posts").select("id", {
				count: "exact",
				head: true
			}).eq("author_id", user.id);
			if (error) throw error;
			return count ?? 0;
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: !!user,
		onOpenChange: (o) => !o && !pending && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "sm:max-w-lg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Delete user permanently" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					"You are deleting ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "text-foreground",
						children: user?.full_name || user?.email
					}),
					". This can't be undone."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 rounded-lg border border-border bg-secondary/40 p-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-2 font-semibold text-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRoundCog, { className: "h-4 w-4 text-accent" }), isLoading ? "Counting posts…" : `${count} post${count === 1 ? "" : "s"} owned by this user`]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-bold uppercase tracking-wide text-muted-foreground",
							htmlFor: "reassign-owner",
							children: "Transfer all content to (Admins, Editors and Reporters)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							id: "reassign-owner",
							value: owner,
							onChange: (e) => setOwner(e.target.value),
							className: "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent",
							children: candidates.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: c.id,
								children: [
									c.full_name || c.email,
									" — ",
									c.role === "superadmin" ? "Super Admin" : c.role.charAt(0).toUpperCase() + c.role.slice(1)
								]
							}, c.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Posts and media library files move to the selected user, and their byline changes to that user's name."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: onClose,
					disabled: pending,
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "destructive",
					disabled: !owner || pending || isLoading,
					onClick: () => onConfirm(owner),
					children: [pending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), " Confirm deletion"]
				})] })
			]
		})
	});
};
var createUser = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(createSsrRpc("cd9c460959269ea107e4b6323a9cfe88da18b0e56fd60590257a74751a467501"));
var field$1 = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent";
var CreateUserDialog = ({ open, onOpenChange, roles, customRoles }) => {
	const qc = useQueryClient();
	const [f, setF] = (0, import_react.useState)({
		full_name: "",
		email: "",
		password: "",
		role: roles[0]?.key ?? "user",
		custom_role_id: ""
	});
	const [busy, setBusy] = (0, import_react.useState)(false);
	const submit = async (e) => {
		e.preventDefault();
		setBusy(true);
		try {
			const { data, error } = await invokeServerFn(createUser, {
				...f,
				custom_role_id: f.custom_role_id || void 0
			});
			const msg = data?.error;
			if (error || msg) throw new Error(msg || "Unable to create the account.");
			toast.success(`${f.email} account created.`);
			qc.invalidateQueries({ queryKey: ["admin", "users"] });
			setF({
				full_name: "",
				email: "",
				password: "",
				role: roles[0]?.key ?? "user",
				custom_role_id: ""
			});
			onOpenChange(false);
		} catch (err) {
			toast.error(err.message);
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Add New User" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "The account is activated immediately. Share the email and initial password securely with its owner." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-semibold",
							children: "Full Name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: field$1,
							value: f.full_name,
							onChange: (e) => setF({
								...f,
								full_name: e.target.value
							}),
							required: true,
							maxLength: 100
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-semibold",
							children: "Email"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "email",
							className: field$1,
							value: f.email,
							onChange: (e) => setF({
								...f,
								email: e.target.value
							}),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-semibold",
							children: "Initial Password"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: "new-password",
							className: field$1,
							value: f.password,
							minLength: 8,
							onChange: (e) => setF({
								...f,
								password: e.target.value
							}),
							required: true,
							placeholder: "At least 8 characters"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-semibold",
							children: "Role"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: field$1,
							value: f.role,
							onChange: (e) => setF({
								...f,
								role: e.target.value
							}),
							children: roles.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: r.key,
								children: r.label
							}, r.key))
						})]
					}),
					customRoles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-semibold",
							children: "Custom Role (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: field$1,
							value: f.custom_role_id,
							onChange: (e) => setF({
								...f,
								custom_role_id: e.target.value
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "— None —"
							}), customRoles.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: r.id,
								children: r.name
							}, r.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
						className: "pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onOpenChange(false),
							className: "rounded-lg border border-border px-4 py-2 text-sm font-semibold",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							disabled: busy,
							className: "inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-foreground disabled:opacity-60",
							children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Add New User"]
						})]
					})
				]
			})]
		})
	});
};
var field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent disabled:opacity-60";
/** Edit a user's details and role from inside their record (roles aren't changed from the list). */
function EditUserSheet({ user, onClose, customRoles }) {
	const { isSuperadmin } = useAuth();
	const qc = useQueryClient();
	const [f, setF] = (0, import_react.useState)({
		full_name: "",
		phone: "",
		role: "user",
		custom_role_id: ""
	});
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (user) setF({
			full_name: user.full_name ?? "",
			phone: user.phone ?? "",
			role: user.role,
			custom_role_id: user.custom_role_id
		});
	}, [user]);
	const save = async () => {
		if (!user) return;
		setBusy(true);
		try {
			await manageUser({
				action: "update",
				user_id: user.id,
				full_name: f.full_name,
				phone: f.phone
			});
			if (f.role !== user.role) {
				let del = supabase.from("user_roles").delete().eq("user_id", user.id).neq("role", f.role);
				if (!isSuperadmin) del = del.in("role", [
					"editor",
					"writer",
					"reporter"
				]);
				const { error: e1 } = await del;
				if (e1) throw e1;
				if (f.role !== "user" || isSuperadmin) {
					const { error: e2 } = await supabase.from("user_roles").upsert({
						user_id: user.id,
						role: f.role
					}, {
						onConflict: "user_id,role",
						ignoreDuplicates: true
					});
					if (e2) throw e2;
				}
			}
			if (isSuperadmin && f.custom_role_id !== user.custom_role_id) {
				const { error } = await supabase.from("user_custom_roles").delete().eq("user_id", user.id);
				if (error) throw error;
				if (f.custom_role_id) {
					const { error: e2 } = await supabase.from("user_custom_roles").insert({
						user_id: user.id,
						role_id: f.custom_role_id
					});
					if (e2) throw e2;
				}
			}
			toast.success("User updated.");
			qc.invalidateQueries({ queryKey: ["admin", "users"] });
			onClose();
		} catch (e) {
			toast.error(e.message);
		} finally {
			setBusy(false);
		}
	};
	const roleOpts = ROLES.filter((r) => isSuperadmin || ADMIN_ASSIGNABLE.includes(r.key));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open: !!user,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			className: "flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, {
					className: "border-b border-border p-6 text-left",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [user?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: user.avatar_url,
							alt: "",
							className: "h-14 w-14 rounded-full object-cover ring-2 ring-border"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid h-14 w-14 place-items-center rounded-full bg-accent-soft text-xl font-bold text-accent",
							children: (user?.full_name || user?.email || "?").slice(0, 1).toUpperCase()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
								className: "truncate",
								children: "Edit User"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
								className: "truncate",
								children: user?.email
							})]
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 space-y-5 p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
								children: "Account"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-sm font-semibold",
								children: ["Display name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: f.full_name,
									onChange: (e) => setF({
										...f,
										full_name: e.target.value
									}),
									maxLength: 100,
									className: `${field} mt-1`
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-sm font-semibold",
								children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: user?.email ?? "",
									disabled: true,
									className: `${field} mt-1`
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-sm font-semibold",
								children: ["Contact number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: f.phone,
									onChange: (e) => setF({
										...f,
										phone: e.target.value
									}),
									inputMode: "tel",
									placeholder: "+977 98XXXXXXXX",
									maxLength: 30,
									className: `${field} mt-1`
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
								children: "Role"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-2",
								children: roleOpts.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: `flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${f.role === r.key ? "border-accent bg-accent-soft" : "border-border hover:bg-secondary"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "radio",
										name: "role",
										checked: f.role === r.key,
										onChange: () => setF({
											...f,
											role: r.key
										}),
										className: "mt-1 accent-[hsl(var(--accent))]"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-sm font-semibold",
										children: r.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-xs text-muted-foreground",
										children: r.desc
									})] })]
								}, r.key))
							}),
							customRoles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-sm font-semibold",
								children: ["Custom role", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: f.custom_role_id,
									onChange: (e) => setF({
										...f,
										custom_role_id: e.target.value
									}),
									className: `${field} mt-1`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "No custom role"
									}), customRoles.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: r.id,
										children: r.name
									}, r.id))]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
								to: "/admin/roles",
								className: "inline-block text-xs font-semibold text-accent hover:underline",
								children: "Review what each role can do →"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sticky bottom-0 z-10 flex justify-end gap-2 border-t border-border bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: onClose,
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: save,
						disabled: busy,
						children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-4 w-4" }), " Update User"]
					})]
				})
			]
		})
	});
}
var ROLES = [
	{
		key: "superadmin",
		label: "Super Admin",
		desc: "All permissions, including role management",
		tone: "bg-destructive/10 text-destructive"
	},
	{
		key: "admin",
		label: "Administrator",
		desc: "Manage content, ads, settings and deletions",
		tone: "bg-accent/15 text-accent"
	},
	{
		key: "editor",
		label: "Editor",
		desc: "Write, edit and publish posts; moderate comments",
		tone: "bg-primary/10 text-primary"
	},
	{
		key: "writer",
		label: "Writer",
		desc: "Write, edit and publish own stories directly",
		tone: "bg-accent-soft text-accent"
	},
	{
		key: "reporter",
		label: "Reporter",
		desc: "Save own drafts or submit posts for review",
		tone: "bg-secondary text-primary"
	},
	{
		key: "user",
		label: "Reader",
		desc: "Comment, follow categories and receive search alerts",
		tone: "bg-secondary text-muted-foreground"
	}
];
var RANK = {
	superadmin: 0,
	admin: 1,
	editor: 2,
	writer: 3,
	reporter: 4,
	user: 5
};
var ADMIN_ASSIGNABLE = [
	"editor",
	"writer",
	"reporter",
	"user"
];
var primaryRole = (roles) => [...roles].sort((a, b) => RANK[a] - RANK[b])[0] ?? "user";
/** Calls the server-side user manager, which re-checks the caller's role. */
async function manageUser(body) {
	const { data, error } = await invokeServerFn(manageUserFn, body);
	const msg = data?.error;
	if (error || msg) throw new Error(msg || "The account couldn't be updated.");
}
var AdminUsers = () => {
	const { user: me, isSuperadmin } = useAuth();
	const qc = useQueryClient();
	const [q, setQ] = (0, import_react.useState)("");
	const [tab, setTab] = (0, import_react.useState)("all");
	const [creating, setCreating] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [deleting, setDeleting] = (0, import_react.useState)(null);
	const { data: customRoles = [] } = useCustomRoles();
	const { data: rows = [], isLoading } = useQuery({
		queryKey: ["admin", "users"],
		queryFn: async () => {
			const [{ data: profiles, error }, { data: roles }, { data: status }, { data: grants }] = await Promise.all([
				supabase.from("profiles").select("id, full_name, email, phone, avatar_url, created_at").order("created_at"),
				supabase.from("user_roles").select("user_id, role"),
				supabase.from("user_account_status").select("user_id, status"),
				supabase.from("user_custom_roles").select("user_id, role_id")
			]);
			if (error) throw error;
			return (profiles ?? []).map((p) => {
				const rs = (roles ?? []).filter((r) => r.user_id === p.id).map((r) => r.role);
				return {
					...p,
					role: primaryRole(rs),
					trashed: (status ?? []).some((s) => s.user_id === p.id && s.status === "trash"),
					custom_role_id: (grants ?? []).find((g) => g.user_id === p.id)?.role_id ?? ""
				};
			});
		}
	});
	const act = useMutation({
		mutationFn: manageUser,
		onSuccess: (_d, v) => {
			toast.success(v["action"] === "trash" ? "User moved to Trash." : v["action"] === "restore" ? "User restored." : "User deleted permanently.");
			qc.invalidateQueries({ queryKey: ["admin", "users"] });
			if (v["action"] === "delete") {
				setDeleting(null);
				qc.invalidateQueries({ queryKey: ["admin"] });
				qc.invalidateQueries({ queryKey: ["posts"] });
			}
		},
		onError: (e) => toast.error(e.message)
	});
	const canManage = (u) => u.id !== me?.id && (isSuperadmin || ADMIN_ASSIGNABLE.includes(u.role));
	const shown = (0, import_react.useMemo)(() => {
		const t = q.trim().toLowerCase();
		return rows.filter((u) => (tab === "trash" ? u.trashed : !u.trashed && (tab === "all" || u.role === tab)) && (!t || `${u.full_name ?? ""} ${u.email ?? ""} ${u.phone ?? ""}`.toLowerCase().includes(t)));
	}, [
		rows,
		q,
		tab
	]);
	const count = (k) => rows.filter((u) => k === "trash" ? u.trashed : !u.trashed && (k === "all" || u.role === k)).length;
	const tabs = [
		{
			key: "all",
			label: "All"
		},
		...ROLES.map((r) => ({
			key: r.key,
			label: r.label
		})),
		{
			key: "trash",
			label: "Trash"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-extrabold text-foreground",
					children: "Users"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Add, edit, trash or delete team members and readers. Open a user to change their role."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
						to: "/admin/roles",
						className: "inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "h-4 w-4" }), " Roles & Permissions"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setCreating(true),
						className: "inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-accent-foreground hover:bg-accent/90",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "h-4 w-4" }), " Add New User"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ok-surface overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center gap-x-1 gap-y-2 border-b border-border px-4 pt-3",
						children: tabs.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setTab(t.key),
							className: `-mb-px border-b-2 px-3 pb-2.5 text-sm font-semibold transition-colors ${tab === t.key ? "border-accent text-accent" : "border-transparent text-muted-foreground hover:text-foreground"}`,
							children: [
								t.label,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-1 rounded-full bg-secondary px-1.5 py-0.5 text-[11px] tabular-nums",
									children: adminNumber(count(t.key))
								})
							]
						}, t.key))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3 border-b border-border p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative min-w-[220px] flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: q,
								onChange: (e) => setQ(e.target.value),
								placeholder: "Search by name, email or phone",
								className: "w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm outline-hidden focus:border-accent"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1.5 text-sm text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4" }),
								" ",
								adminNumber(shown.length),
								" users"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full min-w-[820px] text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "bg-secondary/60 text-left text-[11px] uppercase tracking-wider text-muted-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-4 py-3",
										children: "User"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3",
										children: "Email"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3",
										children: "Contact Number"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3",
										children: "Role"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-3",
										children: "Joined"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-4 py-3 text-right",
										children: "Actions"
									})
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
								className: "divide-y divide-border",
								children: [
									isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRowsSkeleton, { cols: 6 }),
									!isLoading && !shown.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										colSpan: 6,
										className: "p-10 text-center text-muted-foreground",
										children: "No users found."
									}) }),
									shown.map((u) => {
										const self = u.id === me?.id;
										const manage = canManage(u);
										const r = ROLES.find((x) => x.key === u.role);
										const custom = customRoles.find((c) => c.id === u.custom_role_id);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: `transition-colors hover:bg-secondary/40 ${u.trashed ? "opacity-70" : ""}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-4 py-3",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-3",
														children: [u.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
															loading: "lazy",
															decoding: "async",
															src: u.avatar_url,
															alt: "",
															className: "h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-border"
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent-soft font-bold text-accent",
															children: (u.full_name || u.email || "?").slice(0, 1).toUpperCase()
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "min-w-0",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	disabled: !manage,
																	onClick: () => setEditing(u),
																	className: "truncate text-left font-semibold text-foreground enabled:hover:text-accent",
																	children: u.full_name || u.email?.split("@")[0] || "—"
																}),
																self && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "ml-1.5 text-xs text-muted-foreground",
																	children: "(you)"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "text-xs text-muted-foreground",
																	children: ["@", u.email?.split("@")[0] ?? "user"]
																})
															]
														})]
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-3 py-3 text-muted-foreground",
													children: u.email ?? "—"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-3 py-3 tabular-nums text-muted-foreground",
													children: u.phone || "—"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-3 py-3",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex flex-wrap gap-1",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: `rounded-sm px-2 py-0.5 text-xs font-bold ${r.tone}`,
																children: r.label
															}),
															custom && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "rounded-sm border border-border px-2 py-0.5 text-xs font-semibold text-foreground",
																children: custom.name
															}),
															u.trashed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "rounded-sm bg-destructive/10 px-2 py-0.5 text-xs font-bold text-destructive",
																children: "Trashed"
															})
														]
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "whitespace-nowrap px-3 py-3 text-muted-foreground",
													children: new Date(u.created_at).toLocaleDateString("en-GB", {
														day: "2-digit",
														month: "short",
														year: "numeric"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-4 py-3",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex items-center justify-end gap-1",
														children: !u.trashed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															disabled: !manage,
															onClick: () => setEditing(u),
															title: manage ? "Edit" : self ? "Edit your account from your profile page" : "Only a Super Admin can edit this user",
															"aria-label": "Edit",
															className: "rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-accent disabled:opacity-30",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															disabled: !manage || act.isPending,
															title: "Move to Trash",
															"aria-label": "Move to Trash",
															onClick: async () => {
																if (await confirmDialog(`${u.full_name || u.email} won't be able to sign in until restored.`, {
																	title: "Move user to Trash?",
																	confirmLabel: "Move to Trash"
																})) act.mutate({
																	action: "trash",
																	user_id: u.id
																});
															},
															className: "rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
														})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															disabled: !manage || act.isPending,
															onClick: () => act.mutate({
																action: "restore",
																user_id: u.id
															}),
															title: "Restore",
															"aria-label": "Restore",
															className: "inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-accent hover:bg-accent-soft disabled:opacity-30",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), " Restore"]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															disabled: !manage || act.isPending,
															title: "Delete permanently",
															"aria-label": "Delete permanently",
															onClick: () => setDeleting(u),
															className: "inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-30",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5" }), " Delete"]
														})] })
													})
												})
											]
										}, u.id);
									})
								]
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeleteUserDialog, {
				user: deleting,
				users: rows,
				defaultOwner: me?.id,
				pending: act.isPending,
				onClose: () => setDeleting(null),
				onConfirm: (to) => deleting && act.mutate({
					action: "delete",
					user_id: deleting.id,
					reassign_to: to
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditUserSheet, {
				user: editing,
				onClose: () => setEditing(null),
				customRoles: isSuperadmin ? customRoles : []
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreateUserDialog, {
				open: creating,
				onOpenChange: setCreating,
				roles: ROLES.filter((r) => isSuperadmin || ADMIN_ASSIGNABLE.includes(r.key)),
				customRoles: isSuperadmin ? customRoles : []
			})
		]
	});
};
var SplitComponent = AdminUsers;
//#endregion
export { SplitComponent as component };
