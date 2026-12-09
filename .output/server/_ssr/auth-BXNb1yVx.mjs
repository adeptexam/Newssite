import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { o as objectType, s as stringType } from "../_libs/zod.mjs";
import { w as useHydrated } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as useNavigate$1, t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { Ct as Mail, Dn as ChartColumn, Dt as LoaderCircle, Et as Lock, Fn as Bell, Hn as ArrowRight, Nn as Bookmark, Un as ArrowLeft, Wt as House, Xt as Globe, an as Eye, d as UserRound, f as UserPlus, on as EyeOff } from "../_libs/lucide-react.mjs";
import { t as BRAND } from "./brand-BQ5g5CjJ.mjs";
import { o as useAuth } from "./useAuth-aZMc60ul.mjs";
import { t as BrandLogo } from "./BrandLogo-DaeGpmOB.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createSsrRpc } from "./createSsrRpc-BTJLJkqA.mjs";
import { t as invokeServerFn } from "./invokeServerFn-DtDg8jL-.mjs";
import { t as createLovableAuth } from "../_libs/lovable.dev__cloud-auth-js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-BXNb1yVx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var authGateway = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(createSsrRpc("303da4fb4be6cae3077f04fca4c7ccb2bf595f64b96f7ce8edc11c0ee2bf76f6"));
var lovableAuth = createLovableAuth();
var lovable = { auth: { signInWithOAuth: async (provider, opts) => {
	const result = await lovableAuth.signInWithOAuth(provider, {
		...opts,
		extraParams: { ...opts?.extraParams }
	});
	if (result.redirected) return result;
	if (result.error) return result;
	try {
		await supabase.auth.setSession(result.tokens);
	} catch (e) {
		return { error: e instanceof Error ? e : new Error(String(e)) };
	}
	return result;
} } };
var schema = objectType({
	email: stringType().trim().email({ message: "मान्य इमेल दिनुहोस्" }).max(255),
	password: stringType().min(6, { message: "पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ" }).max(72),
	fullName: stringType().trim().max(100).optional()
});
var Auth = () => {
	const hydrated = useHydrated();
	const [mode, setMode] = (0, import_react.useState)("signin");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [showPw, setShowPw] = (0, import_react.useState)(false);
	const [lang, setLang] = (0, import_react.useState)("np");
	const { user, canAccessNewsroom: isStaff, loading: authLoading } = useAuth();
	const navigate = useNavigate$1();
	(0, import_react.useEffect)(() => {
		if (user && !authLoading) {
			const t = setTimeout(() => navigate(isStaff ? "/admin" : "/profile", { replace: true }), 400);
			return () => clearTimeout(t);
		}
	}, [
		user,
		isStaff,
		authLoading,
		navigate
	]);
	const forgot = async () => {
		const e = stringType().trim().email().safeParse(email);
		if (!e.success) {
			toast.error("पहिले आफ्नो इमेल लेख्नुहोस्");
			return;
		}
		const { data, error } = await invokeServerFn(authGateway, {
			action: "reset",
			email: e.data
		});
		if (error || data?.error) {
			toast.error(data?.error ?? "धेरै प्रयास भयो वा सेवा उपलब्ध छैन");
			return;
		}
		toast.success("इमेल दर्ता भएको भए पासवर्ड रिसेट लिंक पठाइयो।");
	};
	const google = async () => {
		if ((await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" })).error) toast.error("Google लगइन असफल भयो");
	};
	const submit = async (e) => {
		e.preventDefault();
		const parsed = schema.safeParse({
			email,
			password,
			fullName
		});
		if (!parsed.success) {
			toast.error(parsed.error.errors[0]?.message ?? "Please check the form.");
			return;
		}
		setLoading(true);
		try {
			const { data, error } = await invokeServerFn(authGateway, {
				action: mode === "signin" ? "signin" : "signup",
				email: parsed.data.email,
				password,
				full_name: parsed.data.fullName
			});
			if (error || data?.error) {
				let msg = data?.error;
				try {
					msg = msg ?? (await error?.context?.json())?.error;
				} catch {}
				throw new Error(msg ?? "अनुरोध असफल भयो");
			}
			if (mode === "signin") {
				const { error: sErr } = await supabase.auth.setSession({
					access_token: data.access_token,
					refresh_token: data.refresh_token
				});
				if (sErr) throw sErr;
				toast.success("स्वागत छ!");
			} else toast.success("खाता बन्यो — इमेल पुष्टि गर्नुहोस्।");
		} catch (err) {
			toast.error(err.message);
		} finally {
			setLoading(false);
		}
	};
	const T = TEXT[lang];
	const field = "w-full rounded-xl border border-border bg-card py-3 pl-11 pr-3.5 text-sm text-foreground transition-all placeholder:text-muted-foreground focus:outline-hidden focus:ring-4 focus:ring-accent/15 focus:border-accent";
	const iconCls = "pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground";
	const features = [
		[Bell, T.f1],
		[ChartColumn, T.f2],
		[Bookmark, T.f3]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-h-screen overflow-hidden bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "pointer-events-none absolute bottom-0 left-0 h-40 w-full text-primary sm:h-56",
			viewBox: "0 0 1440 220",
			preserveAspectRatio: "none",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				fill: "currentColor",
				opacity: "0.12",
				d: "M0 60 C 420 220 900 240 1440 120 L1440 220 L0 220 Z"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				fill: "currentColor",
				d: "M0 110 C 300 220 560 230 820 220 L0 220 Z"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative mx-auto flex min-h-screen max-w-6xl flex-col px-5 py-5 sm:px-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-w-0 items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => window.history.length > 1 ? window.history.back() : navigate("/"),
						"aria-label": lang === "np" ? "पछाडि" : "Back",
						className: "inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-semibold text-foreground shadow-xs hover:border-accent hover:text-accent",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: lang === "np" ? "पछाडि" : "Back"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
						to: "/",
						"aria-label": lang === "np" ? "गृहपृष्ठ" : "Home",
						className: "inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-semibold text-foreground shadow-xs hover:border-accent hover:text-accent",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: lang === "np" ? "गृहपृष्ठ" : "Home"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setLang((l) => l === "np" ? "en" : "np"),
					"aria-label": "Change language",
					className: "inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold text-foreground shadow-xs hover:border-accent",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "h-4 w-4" }),
						" ",
						lang === "np" ? "नेपाली" : "English"
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid flex-1 items-center gap-10 py-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "hidden lg:block",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: "/",
							className: "inline-block [&_img]:max-h-16",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, {})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-12 block h-1 w-20 rounded-full bg-accent",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "mt-6 font-noto text-5xl font-bold leading-[1.15] text-primary xl:text-6xl",
							children: [
								T.h1,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-accent",
									children: T.h2
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-5 max-w-md text-lg leading-relaxed text-muted-foreground",
							children: T.lead
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-10 flex divide-x divide-border",
							children: features.map(([I, text], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-3 px-5 first:pl-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-accent",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(I, { className: "h-5 w-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "max-w-[8rem] text-sm leading-snug text-foreground",
									children: text
								})]
							}, i))
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "mx-auto w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-card animate-fade-in sm:p-9",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: "/",
							className: "mx-auto mb-7 flex justify-center [&_img]:max-h-14",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, {})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-1 rounded-full bg-secondary p-1",
							role: "tablist",
							children: ["signin", "signup"].map((m) => {
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "tab",
									"aria-selected": mode === m,
									onClick: () => setMode(m),
									className: `inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold transition-colors ${mode === m ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(m === "signin" ? UserRound : UserPlus, { className: "h-4 w-4" }),
										" ",
										m === "signin" ? T.login : T.signup
									]
								}, m);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-7 font-noto text-3xl font-bold text-primary",
							children: mode === "signin" ? T.welcome : T.create
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: mode === "signin" ? T.welcomeSub : T.createSub
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: submit,
							className: "mt-6 space-y-4",
							children: [
								mode === "signup" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "fullName",
										"aria-label": T.name,
										value: fullName,
										placeholder: T.name,
										onChange: (e) => setFullName(e.target.value),
										maxLength: 100,
										className: field
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: iconCls })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "email",
										"aria-label": T.email,
										type: "email",
										autoComplete: "email",
										placeholder: T.email,
										value: email,
										onChange: (e) => setEmail(e.target.value),
										maxLength: 255,
										required: true,
										className: field
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: iconCls })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "password",
											"aria-label": T.password,
											type: showPw ? "text" : "password",
											placeholder: T.password,
											autoComplete: mode === "signin" ? "current-password" : "new-password",
											value: password,
											onChange: (e) => setPassword(e.target.value),
											maxLength: 72,
											required: true,
											className: `${field} pr-11`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: iconCls }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setShowPw((v) => !v),
											"aria-label": showPw ? T.hide : T.show,
											className: "absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-accent",
											children: showPw ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
										})
									]
								}),
								mode === "signin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex justify-end",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: forgot,
										className: "text-sm font-semibold text-accent hover:underline",
										children: T.forgot
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: loading || !hydrated,
									className: "group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 font-bold text-primary-foreground shadow-md transition-all hover:bg-accent disabled:opacity-60",
									children: [
										loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null,
										mode === "signin" ? T.submitLogin : T.submitSignup,
										!loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 transition-transform group-hover:translate-x-1" })
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "my-5 flex items-center gap-3 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-border" }),
								T.or,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-border" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: google,
							className: "inline-flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-card py-3 text-sm font-bold text-foreground transition-colors hover:border-accent",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
								viewBox: "0 0 24 24",
								className: "h-4 w-4",
								"aria-hidden": "true",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#4285F4",
										d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#34A853",
										d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#FBBC05",
										d: "M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.07H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.83z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#EA4335",
										d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
									})
								]
							}), T.google]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-7 text-center text-xs text-muted-foreground",
							children: [
								"© ",
								(/* @__PURE__ */ new Date()).getFullYear(),
								" ",
								BRAND.name,
								" · ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
									to: "/privacy",
									className: "text-accent hover:underline",
									children: T.privacy
								}),
								" · ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
									to: "/terms",
									className: "text-accent hover:underline",
									children: T.terms
								})
							]
						})
					]
				})]
			})]
		})]
	});
};
var TEXT = {
	np: {
		h1: "हरेक खबर,",
		h2: "तपाईंको हातमा।",
		lead: "राष्ट्रिय, प्रशासनिक तथा समसामयिक विषयका विश्वसनीय र अद्यावधिक सूचना एकै ठाउँमा।",
		f1: "ताजा र विश्वसनीय सूचना",
		f2: "नीति, विश्लेषण र तथ्याङ्क",
		f3: "उपयोगी सन्दर्भ सामग्री",
		login: "लगइन",
		signup: "नयाँ खाता",
		welcome: "फेरि स्वागत छ",
		welcomeSub: "आफ्नो इमेल र पासवर्ड प्रयोग गरी लगइन गर्नुहोस्।",
		create: "नयाँ खाता खोल्नुहोस्",
		createSub: "केही सेकेन्डमै पाठक खाता बनाउनुहोस्।",
		name: "पूरा नाम",
		email: "इमेल",
		password: "पासवर्ड",
		show: "पासवर्ड देखाउनुहोस्",
		hide: "पासवर्ड लुकाउनुहोस्",
		forgot: "पासवर्ड बिर्सनुभयो?",
		submitLogin: "लगइन गर्नुहोस्",
		submitSignup: "खाता खोल्नुहोस्",
		or: "वा",
		google: "Google बाट जारी राख्नुहोस्",
		privacy: "गोपनीयता",
		terms: "सर्तहरू"
	},
	en: {
		h1: "Stay Informed,",
		h2: "Stay Updated.",
		lead: "Trusted, up-to-date national, administrative and current-affairs news in one place.",
		f1: "Fresh and reliable news",
		f2: "Policy, analysis and data",
		f3: "Useful reference material",
		login: "Login",
		signup: "Create Account",
		welcome: "Welcome back",
		welcomeSub: "Log in with your email and password.",
		create: "Create your account",
		createSub: "Set up a reader account in seconds.",
		name: "Full name",
		email: "Email",
		password: "Password",
		show: "Show password",
		hide: "Hide password",
		forgot: "Forgot Password?",
		submitLogin: "Log In",
		submitSignup: "Create Account",
		or: "or",
		google: "Continue with Google",
		privacy: "Privacy",
		terms: "Terms"
	}
};
var SplitComponent = Auth;
//#endregion
export { SplitComponent as component };
