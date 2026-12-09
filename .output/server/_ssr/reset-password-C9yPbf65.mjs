import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { o as useNavigate$1 } from "./router-compat-C4G70BxG.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-C9yPbf65.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var input = "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40";
/** Landing page for emailed password-reset links. */
var ResetPassword = () => {
	const navigate = useNavigate$1();
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (window.location.hash.includes("type=recovery")) setReady(true);
		const { data } = supabase.auth.onAuthStateChange((event) => {
			if (event === "PASSWORD_RECOVERY") setReady(true);
		});
		return () => data.subscription.unsubscribe();
	}, []);
	const submit = async (e) => {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		const password = String(fd.get("next") ?? "");
		if (password.length < 12) {
			toast.error("पासवर्ड कम्तीमा १२ अक्षरको हुनुपर्छ");
			return;
		}
		if (password !== String(fd.get("confirm") ?? "")) {
			toast.error("दुवै पासवर्ड मिलेनन्");
			return;
		}
		const { error } = await supabase.auth.updateUser({ password });
		if (error?.code === "weak_password") {
			toast.error("यो पासवर्ड चुहिएको वा कमजोर सूचीमा छ। अर्को बलियो पासवर्ड राख्नुहोस्।");
			return;
		}
		if (error) {
			toast.error("पासवर्ड परिवर्तन हुन सकेन; नयाँ लिंक माग्नुहोस्");
			return;
		}
		await supabase.auth.signOut({ scope: "global" });
		toast.success("पासवर्ड परिवर्तन भयो। फेरि लगइन गर्नुहोस्।");
		navigate("/auth", { replace: true });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-screen grid place-items-center bg-background p-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "w-full max-w-sm rounded-xl border border-border bg-card p-6 space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-extrabold",
				children: "नयाँ पासवर्ड"
			}), !ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "यो पेज इमेलमा आएको रिसेट लिंकबाट मात्र खुल्छ।"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "next",
					type: "password",
					autoComplete: "new-password",
					placeholder: "नयाँ पासवर्ड (कम्तीमा १२ अक्षर)",
					minLength: 12,
					required: true,
					className: input
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "confirm",
					type: "password",
					autoComplete: "new-password",
					placeholder: "नयाँ पासवर्ड फेरि",
					minLength: 12,
					required: true,
					className: input
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					className: "w-full",
					children: "सेभ गर्नुहोस्"
				})
			] })]
		})
	});
};
var SplitComponent = ResetPassword;
//#endregion
export { SplitComponent as component };
