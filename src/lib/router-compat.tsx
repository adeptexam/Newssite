/**
 * Router-compat shim — bridges react-router-dom v6 call sites to
 * @tanstack/react-router without hand-rewriting every component.
 * This is the same load-bearing pattern used in Klar's dev-copy migration.
 */
import {
  useNavigate as tsNavigate,
  useLocation as tsLocation,
  useParams as tsParams,
  useSearch as tsSearch,
  useRouter,
  Link as TSLink,
  Outlet as TSOutlet,
} from "@tanstack/react-router";
import React, { useMemo, useCallback, forwardRef, type ComponentProps, type ReactNode } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- props are assembled from react-router-style inputs
type AnyProps = any;

// ---------- shared URL parsing ----------

function parseTo(to: string): { pathname: string; search: Record<string, string> | undefined; hash: string | undefined } {
  const [beforeHash = "", hashStr] = (to ?? "").split("#");
  const [pathname, searchStr] = beforeHash.split("?");
  return {
    // react-router keeps the current path for search-only ("?a=1") and
    // hash-only ("#section") targets; TanStack's "." means current route.
    pathname: pathname || ".",
    search: searchStr ? Object.fromEntries(new URLSearchParams(searchStr)) : undefined,
    hash: hashStr || undefined,
  };
}

// ---------- useNavigate ----------

type NavigateOptions = { replace?: boolean | undefined; state?: unknown | undefined };

type NavigateFn = {
  (to: string | number, options?: NavigateOptions | undefined): void;
  (delta: number): void;
};

export function useNavigate(): NavigateFn {
  const tsNav = tsNavigate();
  const router = useRouter();
  return useCallback((to: string | number, options?: NavigateOptions | undefined) => {
    if (typeof to === "number") {
      router.history.go(to);
      return;
    }
    const { pathname, search, hash } = parseTo(to);
    tsNav({
      to: pathname,
      search: search as never,
      hash,
      state: options?.state as never,
      replace: options?.replace,
    } as never);
  }, [tsNav, router]) as NavigateFn;
}

// ---------- useLocation ----------

export function useLocation() {
  const loc = tsLocation();
  return useMemo(
    () => ({
      pathname: loc.pathname,
      search: loc.searchStr ? `?${loc.searchStr}` : "",
      hash: loc.hash ?? "",
      state: (loc.state ?? null) as unknown,
      key: loc.pathname + (loc.searchStr ?? ""),
    }),
    [loc.pathname, loc.searchStr, loc.hash, loc.state],
  );
}

// ---------- useParams ----------

export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>(): T {
  return tsParams({ strict: false } as never) as T;
}


// ---------- useSearchParams (react-router-dom compat) ----------

export function useSearchParams(): [URLSearchParams, (init: URLSearchParams | Record<string, string> | ((prev: URLSearchParams) => URLSearchParams), opts?: { replace?: boolean } | undefined) => void] {
  const loc = tsLocation();
  const nav = tsNavigate();
  const router = useRouter();
  const params = useMemo(() => new URLSearchParams(loc.searchStr ?? ""), [loc.searchStr]);
  const setParams = useCallback(
    (
      init: URLSearchParams | Record<string, string> | ((prev: URLSearchParams) => URLSearchParams),
      opts?: { replace?: boolean } | undefined,
    ) => {
      // Functional updaters read the router's live location, not the render
      // snapshot — react-router passes call-time params, and chained updates
      // within one tick must see each other's writes.
      const live = router.state.location;
      const current = new URLSearchParams(live.searchStr ?? "");
      const next =
        typeof init === "function"
          ? init(current)
          : init instanceof URLSearchParams
            ? init
            : new URLSearchParams(init);
      const searchObj: Record<string, string> = {};
      next.forEach((v, k) => { searchObj[k] = v; });
      nav({ to: live.pathname, search: searchObj, replace: opts?.replace } as never);
    },
    [nav, router],
  );
  return [params, setParams];
}

// ---------- Link ----------

type LinkProps = Omit<ComponentProps<typeof TSLink>, "to"> & {
  to: string;
  replace?: boolean | undefined;
  state?: unknown | undefined;
  children?: ReactNode | undefined;
  className?: string | undefined;
  onClick?: React.MouseEventHandler<HTMLAnchorElement> | undefined;
  title?: string | undefined;
};

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { to, replace, state, children, ...rest },
  ref,
) {
  const { pathname, search, hash } = parseTo(to);
  return (
    <TSLink
      {...({ ref, to: pathname, search, hash, replace, state, ...rest } as AnyProps)}
    >
      {children}
    </TSLink>
  );
});


// ---------- Navigate ----------

export function Navigate({ to, replace, state }: { to: string; replace?: boolean | undefined; state?: unknown | undefined }) {
  // Navigate once per target; TanStack's <Navigate> re-fires when fresh prop objects are passed, which looped.
  const navigate = tsNavigate();
  const done = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (done.current === to) return;
    done.current = to;
    const { pathname, search, hash } = parseTo(to);
    void navigate({ to: pathname, ...(search ? { search } : {}), ...(hash ? { hash } : {}), state, replace } as AnyProps);
  }, [to, replace, state, navigate]);
  return null;
}

// ---------- Outlet ----------

export const Outlet = TSOutlet;

// ---------- NavLink ----------
// react-router's NavLink: className/style/children may be functions of { isActive }; `end` requires an exact match.

type NavState = { isActive: boolean; isPending: boolean };
type NavLinkProps = Omit<LinkProps, "className" | "style" | "children"> & {
  end?: boolean | undefined;
  className?: string | ((s: NavState) => string | undefined) | undefined;
  style?: React.CSSProperties | ((s: NavState) => React.CSSProperties | undefined) | undefined;
  children?: ReactNode | ((s: NavState) => ReactNode) | undefined;
};

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink(
  { to, end, className, style, children, ...rest },
  ref,
) {
  const { pathname } = tsLocation();
  const target = parseTo(to).pathname.replace(/\/+$/, "") || "/";
  const current = pathname.replace(/\/+$/, "") || "/";
  const isActive = end || target === "/" ? current === target : current === target || current.startsWith(`${target}/`);
  const state: NavState = { isActive, isPending: false };
  return (
    <Link
      {...({
        ref,
        to,
        ...rest,
        "aria-current": isActive ? "page" : undefined,
        className: typeof className === "function" ? className(state) : className,
        style: typeof style === "function" ? style(state) : style,
      } as AnyProps)}
    >
      {typeof children === "function" ? children(state) : children}
    </Link>
  );
});
