import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { Un as ArrowLeft } from "../_libs/lucide-react.mjs";
import { o as useAuth } from "./useAuth-aZMc60ul.mjs";
import { t as RolePermissionsPanel } from "./RolePermissionsPanel-C7X-iITg.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/roles-p_QFsVCy.js
var import_jsx_runtime = require_jsx_runtime();
/** Dedicated Roles & Permissions screen (moved out of the Users list). */
var AdminRoles = () => {
	const { isSuperadmin } = useAuth();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
					to: "/admin/users",
					className: "inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-accent",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Users"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 text-2xl font-extrabold text-foreground",
					children: "Roles & Permissions"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: isSuperadmin ? "Set what each role can create, view, edit and delete, and build custom roles." : "Review what each role can do. Only a Super Admin can change permissions."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold text-foreground",
					children: "Fixed newsroom rules"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-2 list-disc space-y-1 pl-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Only Super Admins and Admins can delete posts (single or bulk). Editors, Writers and Reporters can't delete any post, even their own." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Editors, Writers and Reporters see and edit only their own posts, dashboard reports and analytics. Admins and Super Admins see and edit all." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Writers publish or schedule their own stories directly. Reporters save drafts and submit them for review; an Editor or Admin publishes them." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Before a user is deleted, all their posts must be transferred to an active Admin, Editor, Writer or Reporter." })
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RolePermissionsPanel, { editable: isSuperadmin })
		]
	});
};
var SplitComponent = AdminRoles;
//#endregion
export { SplitComponent as component };
