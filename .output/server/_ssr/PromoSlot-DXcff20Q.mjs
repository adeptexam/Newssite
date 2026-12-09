import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PromoSlot-DXcff20Q.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LazyAdSlot = (0, import_react.lazy)(() => import("./AdSlot-Ykx-tQUY.mjs").catch(() => ({ default: () => null })));
/**
* Lazy-loads the ad slot component so browser ad blockers blocking `/ads/`
* modules never prevent the rest of the application from hydrating.
*/
var PromoSlot = (props) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
	fallback: null,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LazyAdSlot, { ...props })
});
//#endregion
export { PromoSlot as t };
