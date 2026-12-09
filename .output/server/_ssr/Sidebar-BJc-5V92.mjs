import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as PromoSlot } from "./PromoSlot-DXcff20Q.mjs";
import { n as RecentBox, t as PopularBox } from "./RecentBox-DJ6G6m97.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Sidebar-BJc-5V92.js
var import_jsx_runtime = require_jsx_runtime();
var Sidebar = (_props) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
	className: "space-y-6",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, {
			slot: "sidebar_top",
			variant: "box"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopularBox, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, {
			slot: "sidebar_mid",
			variant: "box"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecentBox, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lg:sticky lg:top-24",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromoSlot, {
				slot: "sidebar_bottom",
				variant: "box"
			})
		})
	]
});
//#endregion
export { Sidebar as t };
