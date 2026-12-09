import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { C as useRouter, S as useParams, b as Link, g as Outlet, p as useLocation, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-compat-C4G70BxG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Router-compat shim — bridges react-router-dom v6 call sites to
* @tanstack/react-router without hand-rewriting every component.
* This is the same load-bearing pattern used in Klar's dev-copy migration.
*/
function parseTo(to) {
	const [beforeHash = "", hashStr] = (to ?? "").split("#");
	const [pathname, searchStr] = beforeHash.split("?");
	return {
		pathname: pathname || ".",
		search: searchStr ? Object.fromEntries(new URLSearchParams(searchStr)) : void 0,
		hash: hashStr || void 0
	};
}
function useNavigate$1() {
	const tsNav = useNavigate();
	const router = useRouter();
	return (0, import_react.useCallback)((to, options) => {
		if (typeof to === "number") {
			router.history.go(to);
			return;
		}
		const { pathname, search, hash } = parseTo(to);
		tsNav({
			to: pathname,
			search,
			hash,
			state: options?.state,
			replace: options?.replace
		});
	}, [tsNav, router]);
}
function useLocation$1() {
	const loc = useLocation();
	return (0, import_react.useMemo)(() => ({
		pathname: loc.pathname,
		search: loc.searchStr ? `?${loc.searchStr}` : "",
		hash: loc.hash ?? "",
		state: loc.state ?? null,
		key: loc.pathname + (loc.searchStr ?? "")
	}), [
		loc.pathname,
		loc.searchStr,
		loc.hash,
		loc.state
	]);
}
function useParams$1() {
	return useParams({ strict: false });
}
function useSearchParams() {
	const loc = useLocation();
	const nav = useNavigate();
	const router = useRouter();
	return [(0, import_react.useMemo)(() => new URLSearchParams(loc.searchStr ?? ""), [loc.searchStr]), (0, import_react.useCallback)((init, opts) => {
		const live = router.state.location;
		const current = new URLSearchParams(live.searchStr ?? "");
		const next = typeof init === "function" ? init(current) : init instanceof URLSearchParams ? init : new URLSearchParams(init);
		const searchObj = {};
		next.forEach((v, k) => {
			searchObj[k] = v;
		});
		nav({
			to: live.pathname,
			search: searchObj,
			replace: opts?.replace
		});
	}, [nav, router])];
}
var Link$1 = (0, import_react.forwardRef)(function Link$2({ to, replace, state, children, ...rest }, ref) {
	const { pathname, search, hash } = parseTo(to);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		ref,
		to: pathname,
		search,
		hash,
		replace,
		state,
		...rest,
		children
	});
});
function Navigate({ to, replace, state }) {
	const navigate = useNavigate();
	const done = import_react.useRef(null);
	import_react.useEffect(() => {
		if (done.current === to) return;
		done.current = to;
		const { pathname, search, hash } = parseTo(to);
		navigate({
			to: pathname,
			...search ? { search } : {},
			...hash ? { hash } : {},
			state,
			replace
		});
	}, [
		to,
		replace,
		state,
		navigate
	]);
	return null;
}
var Outlet$1 = Outlet;
var NavLink = (0, import_react.forwardRef)(function NavLink({ to, end, className, style, children, ...rest }, ref) {
	const { pathname } = useLocation();
	const target = parseTo(to).pathname.replace(/\/+$/, "") || "/";
	const current = pathname.replace(/\/+$/, "") || "/";
	const isActive = end || target === "/" ? current === target : current === target || current.startsWith(`${target}/`);
	const state = {
		isActive,
		isPending: false
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
		ref,
		to,
		...rest,
		"aria-current": isActive ? "page" : void 0,
		className: typeof className === "function" ? className(state) : className,
		style: typeof style === "function" ? style(state) : style,
		children: typeof children === "function" ? children(state) : children
	});
});
//#endregion
export { useLocation$1 as a, useSearchParams as c, Outlet$1 as i, NavLink as n, useNavigate$1 as o, Navigate as r, useParams$1 as s, Link$1 as t };
