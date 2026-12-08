import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useStickyMenu-BuDzOdnN.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var KEY = "ok:sticky-menu";
var EVENT = "ok:sticky-menu-change";
function getStickyMenu() {
	if (typeof window === "undefined") return true;
	return window.localStorage.getItem(KEY) !== "off";
}
function setStickyMenu(enabled) {
	window.localStorage.setItem(KEY, enabled ? "on" : "off");
	window.dispatchEvent(new CustomEvent(EVENT, { detail: enabled }));
}
/** Site-wide preference controlling whether the main nav sticks to the top. */
function useStickyMenu() {
	const [enabled, setEnabled] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		const sync = () => setEnabled(getStickyMenu());
		sync();
		window.addEventListener(EVENT, sync);
		window.addEventListener("storage", sync);
		return () => {
			window.removeEventListener(EVENT, sync);
			window.removeEventListener("storage", sync);
		};
	}, []);
	return {
		sticky: enabled,
		setSticky: setStickyMenu,
		toggleSticky: () => setStickyMenu(!getStickyMenu())
	};
}
//#endregion
export { useStickyMenu as t };
