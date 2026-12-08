import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as supabase } from "./client-BqXUOM6H.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAuth-B4q0NYSV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ACTION_LABELS = {
	view: "View",
	create: "Create",
	edit: "Edit",
	delete: "Delete",
	publish: "Publish"
};
/** Features and the CRUD actions each supports; keys are `${module}.${action}` and match the database checks. */
var MODULES = [
	{
		key: "posts",
		label: "Posts",
		legacy: ["posts.write", "posts.edit_all"],
		actions: {
			view: "View all posts and drafts",
			create: "Create own drafts and submit for review",
			edit: "Edit other authors’ posts",
			delete: "Delete posts",
			publish: "Publish and schedule posts"
		}
	},
	{
		key: "categories",
		label: "Categories",
		legacy: ["categories.manage"],
		actions: {
			create: "Add categories",
			edit: "Edit and reorder categories",
			delete: "Delete categories"
		}
	},
	{
		key: "comments",
		label: "Comments",
		legacy: ["comments.moderate"],
		actions: {
			view: "View all comments",
			edit: "Approve, reject and reply",
			delete: "Delete comments"
		}
	},
	{
		key: "ads",
		label: "Ads",
		legacy: ["ads.manage"],
		actions: {
			view: "View ads and reports",
			create: "Create ads",
			edit: "Edit, activate and deactivate ads",
			delete: "Delete ads"
		}
	},
	{
		key: "analytics",
		label: "Analytics",
		legacy: [],
		actions: { view: "View analytics" }
	},
	{
		key: "settings",
		label: "Settings",
		legacy: ["settings.manage"],
		actions: { edit: "Edit and save settings" }
	}
];
var ALL_PERMISSIONS = MODULES.flatMap((m) => Object.keys(m.actions).map((a) => `${m.key}.${a}`));
/** Old umbrella keys stay valid: each one grants these granular rights. */
var LEGACY_MAP = {
	"posts.write": ["posts.create"],
	"posts.edit_all": [
		"posts.view",
		"posts.edit",
		"posts.publish"
	],
	"posts.delete": ["posts.delete"],
	"categories.manage": [
		"categories.create",
		"categories.edit",
		"categories.delete"
	],
	"comments.moderate": [
		"comments.view",
		"comments.edit",
		"comments.delete"
	],
	"ads.manage": [
		"ads.view",
		"ads.create",
		"ads.edit",
		"ads.delete"
	],
	"analytics.view": ["analytics.view"],
	"settings.manage": ["settings.edit"]
};
/** Replace legacy keys with their granular equivalents. */
function normalize(keys) {
	const out = /* @__PURE__ */ new Set();
	keys.forEach((k) => (LEGACY_MAP[k] ?? [k]).forEach((x) => out.add(x)));
	return [...out];
}
/** Rights each built-in role always has (enforced by the database's base rules). */
var BASE_PERMISSIONS = {
	superadmin: ALL_PERMISSIONS,
	admin: ALL_PERMISSIONS,
	editor: normalize([
		"posts.write",
		"posts.edit_all",
		"comments.moderate",
		"analytics.view"
	]),
	writer: ["posts.create"],
	reporter: ["posts.create"],
	user: []
};
/** Effective rights = built-in base + extras granted by the superadmin. */
function effectivePermissions(roles, extras) {
	const out = new Set(normalize(extras));
	roles.forEach((r) => BASE_PERMISSIONS[r]?.forEach((p) => out.add(p)));
	return out;
}
/** True when `perm` is held; a legacy umbrella key (e.g. "ads.manage") means "any right in that feature". */
function hasPerm(perms, perm) {
	if (perms.has(perm)) return true;
	if (LEGACY_MAP[perm]) {
		const mod = perm.split(".")[0];
		return [...perms].some((p) => p.startsWith(mod + "."));
	}
	return false;
}
var AuthContext = (0, import_react.createContext)(void 0);
var AuthProvider = ({ children }) => {
	const [session, setSession] = (0, import_react.useState)(null);
	const [user, setUser] = (0, import_react.useState)(null);
	const [roles, setRoles] = (0, import_react.useState)([]);
	const [extras, setExtras] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let active = true;
		const loadRoles = async (uid) => {
			const [roleResult, permissionResult] = await Promise.all([supabase.from("user_roles").select("role").eq("user_id", uid), supabase.rpc("my_permissions")]);
			if (!active) return;
			setRoles((roleResult.data ?? []).map((r) => r.role));
			setExtras(permissionResult.data ?? []);
			setLoading(false);
		};
		let currentUid = null;
		const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
			setSession(nextSession);
			const nextUid = nextSession?.user?.id ?? null;
			setUser((prev) => prev?.id === nextUid ? prev : nextSession?.user ?? null);
			if (nextSession?.user) {
				if (nextUid !== currentUid) {
					currentUid = nextUid;
					setLoading(true);
					setTimeout(() => loadRoles(nextSession.user.id), 0);
				}
			} else {
				currentUid = null;
				setRoles([]);
				setExtras([]);
				setLoading(false);
			}
		});
		supabase.auth.getSession().then(({ data }) => {
			setSession(data.session);
			setUser(data.session?.user ?? null);
			if (data.session?.user) loadRoles(data.session.user.id);
			else setLoading(false);
		});
		return () => {
			active = false;
			sub.subscription.unsubscribe();
		};
	}, []);
	const isSuperadmin = roles.includes("superadmin");
	const isAdmin = isSuperadmin || roles.includes("admin");
	const isStaff = isAdmin || roles.includes("editor");
	const isReporter = !isStaff && roles.includes("reporter");
	const isWriter = !isStaff && !isReporter && roles.includes("writer");
	const roleLabel = isSuperadmin ? "Super Admin" : isAdmin ? "Administrator" : isStaff ? "Editor" : isWriter ? "Writer" : isReporter ? "Reporter" : "Reader";
	const perms = effectivePermissions(roles, extras);
	const can = (perm) => isSuperadmin || hasPerm(perms, perm);
	const canAccessNewsroom = isStaff || isReporter || isWriter || perms.size > 0;
	const signOut = async () => {
		await supabase.auth.signOut();
		setRoles([]);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value: {
			user,
			session,
			roles,
			loading,
			isStaff,
			isAdmin,
			isSuperadmin,
			isReporter,
			isWriter,
			roleLabel,
			canAccessNewsroom,
			can,
			signOut
		},
		children
	});
};
var useAuth = () => {
	const ctx = (0, import_react.useContext)(AuthContext);
	if (!ctx) throw new Error("useAuth must be used within AuthProvider");
	return ctx;
};
//#endregion
export { normalize as a, MODULES as i, AuthProvider as n, useAuth as o, BASE_PERMISSIONS as r, ACTION_LABELS as t };
