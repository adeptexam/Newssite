import { z as require_jsx_runtime } from "./_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Route } from "./_slug-Dikhuokj.mjs";
import { t as StaticPage } from "./_ssr/StaticPage-8JctGJd2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_slug-BLNZSGwi.js
var import_jsx_runtime = require_jsx_runtime();
function PageRoute() {
	const { slug } = Route.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaticPage, {
		slug,
		custom: true
	});
}
//#endregion
export { PageRoute as component };
