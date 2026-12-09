import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as AlertDialogDescription$1, c as AlertDialogTitle$1, i as AlertDialogContent$1, n as AlertDialogAction$1, o as AlertDialogOverlay$1, r as AlertDialogCancel$1, s as AlertDialogPortal$1, t as AlertDialog$1, z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { n as buttonVariants, r as cn } from "./button-WzBdf3Qo.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ConfirmDialog-D3bylMCP.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AlertDialog = AlertDialog$1;
var AlertDialogPortal = AlertDialogPortal$1;
var AlertDialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogOverlay$1, {
	className: cn("fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
AlertDialogOverlay.displayName = AlertDialogOverlay$1.displayName;
var AlertDialogContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogContent$1, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg", className),
	...props
})] }));
AlertDialogContent.displayName = AlertDialogContent$1.displayName;
var AlertDialogHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
AlertDialogHeader.displayName = "AlertDialogHeader";
var AlertDialogFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
AlertDialogFooter.displayName = "AlertDialogFooter";
var AlertDialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle$1, {
	ref,
	className: cn("text-lg font-semibold", className),
	...props
}));
AlertDialogTitle.displayName = AlertDialogTitle$1.displayName;
var AlertDialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription$1, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
AlertDialogDescription.displayName = AlertDialogDescription$1.displayName;
var AlertDialogAction = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction$1, {
	ref,
	className: cn(buttonVariants(), className),
	...props
}));
AlertDialogAction.displayName = AlertDialogAction$1.displayName;
var AlertDialogCancel = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel$1, {
	ref,
	className: cn(buttonVariants({ variant: "outline" }), "mt-2 sm:mt-0", className),
	...props
}));
AlertDialogCancel.displayName = AlertDialogCancel$1.displayName;
var push = null;
/** In-app replacement for window.confirm. Resolves true when the user confirms. */
function confirmDialog(message, opts = {}) {
	return new Promise((resolve) => {
		if (!push) return resolve(window.confirm(message));
		push({
			message,
			resolve,
			...opts
		});
	});
}
/** Mount once near the app root. */
function ConfirmHost() {
	const [req, setReq] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		push = setReq;
		return () => {
			push = null;
		};
	}, []);
	const close = (v) => {
		req?.resolve(v);
		setReq(null);
	};
	const destructive = req?.destructive ?? /delete|remove|discard|trash/i.test(`${req?.title ?? ""} ${req?.message ?? ""}`);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
		open: !!req,
		onOpenChange: (o) => {
			if (!o) close(false);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, {
			className: "max-w-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: cn("mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full", destructive ? "bg-destructive/10 text-destructive" : "bg-accent-soft text-accent"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: req?.title ?? (destructive ? "Are you sure?" : "Please confirm") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: req?.message })]
				})]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
				onClick: () => close(false),
				children: req?.cancelLabel ?? "Cancel"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
				onClick: () => close(true),
				className: cn(destructive && "bg-destructive text-destructive-foreground hover:bg-destructive/90"),
				children: req?.confirmLabel ?? (destructive ? "Yes, continue" : "Confirm")
			})] })]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromptHost, {})] });
}
var pushPrompt = null;
/** In-app replacement for window.prompt. Resolves the typed text, or null when cancelled. */
function promptDialog(message, initial = "", opts = {}) {
	return new Promise((resolve) => {
		if (!pushPrompt) return resolve(window.prompt(message, initial));
		pushPrompt({
			message,
			initial,
			resolve,
			...opts
		});
	});
}
function PromptHost() {
	const [req, setReq] = (0, import_react.useState)(null);
	const [value, setValue] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		pushPrompt = (r) => {
			setValue(r.initial);
			setReq(r);
		};
		return () => {
			pushPrompt = null;
		};
	}, []);
	const close = (v) => {
		req?.resolve(v);
		setReq(null);
	};
	const ok = req?.requireText ? value.trim() === req.requireText : value.trim().length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
		open: !!req,
		onOpenChange: (o) => {
			if (!o) close(null);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogContent, {
			className: "max-w-md",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (e) => {
					e.preventDefault();
					if (ok) close(value.trim());
				},
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, {
						className: "text-left",
						children: req?.title ?? req?.message
					}), req?.title && req.message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
						className: "text-left",
						children: req.message
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1.5",
						children: [req?.label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-semibold text-foreground",
							children: req.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							autoFocus: true,
							value,
							onChange: (e) => setValue(e.target.value),
							placeholder: req?.placeholder,
							className: "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring/30"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
						type: "button",
						onClick: () => close(null),
						children: req?.cancelLabel ?? "रद्द गर्नुहोस्"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: !ok,
						className: cn("inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold disabled:opacity-50", req?.destructive ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground"),
						children: req?.confirmLabel ?? "ठीक छ"
					})] })
				]
			})
		})
	});
}
//#endregion
export { confirmDialog as n, promptDialog as r, ConfirmHost as t };
