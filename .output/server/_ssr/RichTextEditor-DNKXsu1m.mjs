import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as purify_default } from "../_libs/dompurify.mjs";
import { At as ListIndentIncrease, Bt as Image, Cn as ChevronRight, D as TextAlignEnd, E as TextAlignJustify, En as Check, F as SquarePlay, Kt as Highlighter, L as Smile, M as Superscript, Mt as ListChecks, N as Subscript, Nt as Link2, O as TextAlignCenter, On as CaseSensitive, Ot as List, P as Strikethrough, Pn as Bold, Pt as LayoutTemplate, Q as Quote, Rn as Baseline, Rt as Italic, T as TextAlignStart, Tn as ChevronDown, Vn as ArrowUpDown, W as Search, X as Redo2, _ as Underline, _n as Circle, a as WandSparkles, cn as Eraser, fn as Copy, g as Undo2, h as Unlink, ht as Minimize2, j as Table2, jt as ListIndentDecrease, kt as ListOrdered, lt as Omega, mn as CodeXml, mt as Minus, pn as Code, st as PenLine, xt as Maximize2 } from "../_libs/lucide-react.mjs";
import { r as cn } from "./button-WzBdf3Qo.mjs";
import { c as fontStack, d as useCustomFonts } from "./customFonts-t9il8K2N.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { r as askForm, t as EditorDialogHost } from "./MediaDialogs-sfuzGQ6r.mjs";
import { t as BLOCKS } from "./editorBlocks-Cp9nVSmv.mjs";
import { a as DropdownMenuItemIndicator, c as DropdownMenuRadioItem$1, d as DropdownMenuSubTrigger$1, f as DropdownMenuTrigger$1, i as DropdownMenuItem$1, l as DropdownMenuSeparator$1, n as DropdownMenuCheckboxItem$1, o as DropdownMenuLabel$1, r as DropdownMenuContent$1, s as DropdownMenuPortal, t as DropdownMenu$1, u as DropdownMenuSubContent$1 } from "../_libs/@radix-ui/react-dropdown-menu+[...].mjs";
import { i as PopoverTrigger$1, n as PopoverContent$1, r as PopoverPortal, t as Popover$1 } from "../_libs/radix-ui__react-popover.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/RichTextEditor-DNKXsu1m.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Popover = Popover$1;
var PopoverTrigger = PopoverTrigger$1;
var PopoverContent = import_react.forwardRef(({ className, align = "center", sideOffset = 4, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverPortal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverContent$1, {
	ref,
	align,
	sideOffset,
	className: cn("z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", className),
	...props
}) }));
PopoverContent.displayName = PopoverContent$1.displayName;
var DropdownMenu = DropdownMenu$1;
var DropdownMenuTrigger = DropdownMenuTrigger$1;
var DropdownMenuSubTrigger = import_react.forwardRef(({ className, inset, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuSubTrigger$1, {
	ref,
	className: cn("flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-hidden focus:bg-accent data-[state=open]:bg-accent", inset && "pl-8", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "ml-auto h-4 w-4" })]
}));
DropdownMenuSubTrigger.displayName = DropdownMenuSubTrigger$1.displayName;
var DropdownMenuSubContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSubContent$1, {
	ref,
	className: cn("z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", className),
	...props
}));
DropdownMenuSubContent.displayName = DropdownMenuSubContent$1.displayName;
var DropdownMenuContent = import_react.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuPortal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuContent$1, {
	ref,
	sideOffset,
	className: cn("z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", className),
	...props
}) }));
DropdownMenuContent.displayName = DropdownMenuContent$1.displayName;
var DropdownMenuItem = import_react.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem$1, {
	ref,
	className: cn("relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-hidden transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", inset && "pl-8", className),
	...props
}));
DropdownMenuItem.displayName = DropdownMenuItem$1.displayName;
var DropdownMenuCheckboxItem = import_react.forwardRef(({ className, children, checked, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuCheckboxItem$1, {
	ref,
	className: cn("relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-hidden transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
	checked,
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItemIndicator, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }) })
	}), children]
}));
DropdownMenuCheckboxItem.displayName = DropdownMenuCheckboxItem$1.displayName;
var DropdownMenuRadioItem = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuRadioItem$1, {
	ref,
	className: cn("relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-hidden transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItemIndicator, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-2 w-2 fill-current" }) })
	}), children]
}));
DropdownMenuRadioItem.displayName = DropdownMenuRadioItem$1.displayName;
var DropdownMenuLabel = import_react.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel$1, {
	ref,
	className: cn("px-2 py-1.5 text-sm font-semibold", inset && "pl-8", className),
	...props
}));
DropdownMenuLabel.displayName = DropdownMenuLabel$1.displayName;
var DropdownMenuSeparator = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator$1, {
	ref,
	className: cn("-mx-1 my-1 h-px bg-muted", className),
	...props
}));
DropdownMenuSeparator.displayName = DropdownMenuSeparator$1.displayName;
var DropdownMenuShortcut = ({ className, ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("ml-auto text-xs tracking-widest opacity-60", className),
		...props
	});
};
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";
var btn = "inline-flex h-8 min-w-8 shrink-0 items-center justify-center gap-0.5 rounded-md px-1.5 text-foreground/75 transition-colors hover:bg-accent/10 hover:text-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent/40 data-[on=true]:bg-accent/15 data-[on=true]:text-accent";
var Sep = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
	"aria-hidden": true,
	className: "mx-1 h-6 w-px shrink-0 bg-border"
});
var keep = (e) => e.preventDefault();
var B = ({ icon: Icon, label, onClick, on }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
	type: "button",
	title: label,
	"aria-label": label,
	"data-on": on ? "true" : "false",
	onMouseDown: keep,
	onClick,
	className: btn,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-[18px] w-[18px]" })
});
var Menu$1 = ({ icon: Icon, label, text, children, wide, narrow }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, {
	modal: false,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			title: label,
			"aria-label": label,
			onMouseDown: keep,
			className: `${btn} ${wide ? "w-[150px] justify-between border border-border bg-background px-2 text-xs font-medium" : narrow ? "w-[58px] justify-between border border-border bg-background px-2 text-xs font-medium tabular-nums" : ""}`,
			children: [
				Icon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-[18px] w-[18px]" }),
				text && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "truncate",
					children: text
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-3 w-3 opacity-60" })
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuContent, {
		align: "start",
		side: "bottom",
		collisionPadding: 16,
		onCloseAutoFocus: (e) => e.preventDefault(),
		className: "max-h-[min(480px,var(--radix-dropdown-menu-content-available-height))] w-[min(92vw,280px)] overflow-y-auto overscroll-contain",
		children
	})]
});
var Pop = ({ icon: Icon, label, children, chevron }) => {
	const [open, setOpen] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				title: label,
				"aria-label": label,
				onMouseDown: keep,
				className: btn,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-[18px] w-[18px]" }), chevron && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-3 w-3 opacity-60" })]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverContent, {
			align: "start",
			className: "w-auto p-3",
			onOpenAutoFocus: (e) => e.preventDefault(),
			onCloseAutoFocus: (e) => e.preventDefault(),
			children: children(() => setOpen(false))
		})]
	});
};
var COLORS = [
	"#111827",
	"#374151",
	"#6b7280",
	"#b91c1c",
	"#c2410c",
	"#a16207",
	"#15803d",
	"#0f766e",
	"#0b4fa0",
	"#08315f",
	"#6d28d9",
	"#be185d",
	"#ffffff",
	"#fee2e2",
	"#ffedd5",
	"#fef9c3",
	"#dcfce7",
	"#ccfbf1",
	"#dbeafe",
	"#e0e7ff",
	"#ede9fe",
	"#fce7f3",
	"#f3f4f6",
	"#fff3a3"
];
var SPECIAL = "© ® ™ € £ ¥ ₹ रु ° ± × ÷ ≠ ≤ ≥ ∞ √ ½ ¼ ¾ § ¶ † • … « » “ ” ‘ ’ — – → ← ↑ ↓ ✓ ✗ ★ ☎ ✉ ॐ । ॥ ०१२३४५६७८९".split(/\s+/).flatMap((s) => s.length > 3 ? [...s] : [s]);
var EMOJI = "😀 😂 😊 😍 🤔 😢 😡 😮 👍 👎 👏 🙏 💪 🎉 🔥 ⭐ ❤️ 💔 ✅ ❌ ⚠️ 📢 📰 📷 🎥 📞 📍 🗳️ 🏆 ⚽ 🏏 🌧️ ☀️ 🌏 🇳🇵 🏔️ 🚗 ✈️ 💰 📈 📉 🏥 🎓".split(" ");
var FONTS = [
	["Default", "inherit"],
	["Noto Sans Devanagari", "'Noto Sans Devanagari', sans-serif"],
	["Mukta", "Mukta, sans-serif"],
	["Teko", "Teko, sans-serif"],
	["Inter", "Inter, sans-serif"],
	["Georgia (serif)", "Georgia, serif"],
	["Mono", "ui-monospace, monospace"]
];
var SIZES = [
	"10px",
	"12px",
	"14px",
	"16px",
	"18px",
	"20px",
	"22px",
	"24px",
	"28px",
	"32px",
	"36px",
	"40px",
	"48px"
];
var FORMATS = [
	["p", "Paragraph"],
	["h1", "Heading 1"],
	["h2", "Heading 2"],
	["h3", "Heading 3"],
	["h4", "Heading 4"],
	["h5", "Heading 5"],
	["h6", "Heading 6"],
	["blockquote", "Blockquote"],
	["pre", "Preformatted"]
];
var ColorGrid = ({ onPick, close }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "grid grid-cols-6 gap-1.5",
	children: COLORS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onMouseDown: keep,
		title: c,
		"aria-label": c,
		onClick: () => {
			onPick(c);
			close();
		},
		className: "h-6 w-6 rounded-sm border border-border",
		style: { background: c }
	}, c))
});
function EditorToolbar({ api }) {
	const [state, setState] = (0, import_react.useState)({});
	const [fmt, setFmt] = (0, import_react.useState)("Paragraph");
	const [font, setFont] = (0, import_react.useState)("Default");
	const [size, setSize] = (0, import_react.useState)("18");
	const customFonts = useCustomFonts();
	const [find, setFind] = (0, import_react.useState)("");
	const [repl, setRepl] = (0, import_react.useState)("");
	const [found, setFound] = (0, import_react.useState)(null);
	const [grid, setGrid] = (0, import_react.useState)([0, 0]);
	(0, import_react.useEffect)(() => {
		const onSel = () => {
			const root = api.root();
			const sel = window.getSelection();
			if (!root || !sel?.anchorNode || !root.contains(sel.anchorNode)) return;
			const q = (c) => {
				try {
					return document.queryCommandState(c);
				} catch {
					return false;
				}
			};
			setState({
				bold: q("bold"),
				italic: q("italic"),
				underline: q("underline"),
				strikeThrough: q("strikeThrough"),
				subscript: q("subscript"),
				superscript: q("superscript"),
				ul: q("insertUnorderedList"),
				ol: q("insertOrderedList"),
				left: q("justifyLeft"),
				center: q("justifyCenter"),
				right: q("justifyRight"),
				full: q("justifyFull")
			});
			const tag = String(document.queryCommandValue("formatBlock") || "p").toLowerCase().replace(/[<>]/g, "");
			setFmt(FORMATS.find(([t]) => t === tag)?.[1] ?? "Paragraph");
			const el = sel.anchorNode instanceof HTMLElement ? sel.anchorNode : sel.anchorNode.parentElement;
			if (el) {
				const cs = getComputedStyle(el);
				const first = (cs.fontFamily.split(",")[0] ?? "").replace(/['"]/g, "").trim();
				const own = el.closest("[style*='font-family']");
				setFont(own ? first : "Default");
				setSize(String(Math.round(parseFloat(cs.fontSize))));
			}
		};
		document.addEventListener("selectionchange", onSel);
		return () => document.removeEventListener("selectionchange", onSel);
	}, [api]);
	const { exec, insert } = api;
	const link = () => void api.addLink();
	const image = () => void api.block("image");
	const table = (r, c) => {
		const head = `<thead><tr>${Array.from({ length: c }, (_, i) => `<th>शीर्षक ${i + 1}</th>`).join("")}</tr></thead>`;
		const body = Array.from({ length: Math.max(1, r - 1) }, () => `<tr>${"<td>&nbsp;</td>".repeat(c)}</tr>`).join("");
		insert(`<table>${head}<tbody>${body}</tbody></table><p><br></p>`);
	};
	const listStyle = (type, ordered) => {
		exec(ordered ? "insertOrderedList" : "insertUnorderedList");
		let n = window.getSelection()?.anchorNode;
		while (n && !(n instanceof HTMLElement && /^(UL|OL)$/.test(n.tagName))) n = n.parentElement;
		if (n && type) {
			n.style.listStyleType = type;
			api.exec("insertText", "");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "border-b border-border bg-card",
		role: "toolbar",
		"aria-label": "Editor toolbar",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-0.5 px-2 py-1.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Undo2,
					label: "Undo (Ctrl+Z)",
					onClick: () => exec("undo")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Redo2,
					label: "Redo (Ctrl+Y)",
					onClick: () => exec("redo")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pop, {
					icon: Search,
					label: "Find and Replace",
					children: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex w-64 flex-col gap-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "Find and Replace"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: find,
								onChange: (e) => setFind(e.target.value),
								placeholder: "Find text",
								className: "h-8 rounded-md border border-border bg-background px-2"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: repl,
								onChange: (e) => setRepl(e.target.value),
								placeholder: "Replace with",
								className: "h-8 rounded-md border border-border bg-background px-2"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "flex-1 rounded-md border border-border px-2 py-1.5 font-semibold hover:border-accent",
									onClick: () => setFound(api.findReplace(find, repl, false)),
									children: "Replace"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "flex-1 rounded-md bg-accent px-2 py-1.5 font-semibold text-accent-foreground",
									onClick: () => setFound(api.findReplace(find, repl, true)),
									children: "Replace All"
								})]
							}),
							found !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted-foreground",
								children: [found, " replacements made"]
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Link2,
					label: "Insert Link (Ctrl+K)",
					onClick: link
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Unlink,
					label: "Remove Link",
					onClick: () => exec("unlink")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Quote,
					label: "Blockquote",
					onClick: () => exec("formatBlock", "<blockquote>")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Image,
					label: "Add Media",
					onClick: image
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pop, {
					icon: Table2,
					label: "Table",
					chevron: true,
					children: (close) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onMouseLeave: () => setGrid([0, 0]),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-xs font-semibold",
							children: grid[0] ? `${grid[0]} × ${grid[1]}` : "Choose table dimensions"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-8 gap-0.5",
							children: Array.from({ length: 64 }, (_, i) => {
								const r = Math.floor(i / 8) + 1, c = i % 8 + 1;
								const on = r <= grid[0] && c <= grid[1];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": `${r} × ${c}`,
									onMouseDown: keep,
									onMouseEnter: () => setGrid([r, c]),
									onClick: () => {
										table(r, c);
										close();
									},
									className: `h-4 w-4 rounded-sm border ${on ? "border-accent bg-accent/30" : "border-border"}`
								}, i);
							})
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pop, {
					icon: Omega,
					label: "Special Characters",
					children: (close) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid w-72 grid-cols-10 gap-1",
						children: SPECIAL.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onMouseDown: keep,
							onClick: () => {
								exec("insertText", s);
								close();
							},
							className: "h-7 rounded-sm text-sm hover:bg-accent/10",
							children: s
						}, i))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Minus,
					label: "Horizontal Rule",
					onClick: () => insert("<hr /><p><br></p>")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pop, {
					icon: Smile,
					label: "Emoji",
					children: (close) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid w-72 grid-cols-9 gap-1",
						children: EMOJI.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onMouseDown: keep,
							onClick: () => {
								exec("insertText", s);
								close();
							},
							className: "h-7 rounded-sm text-lg hover:bg-accent/10",
							children: s
						}, s))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: SquarePlay,
					label: "Add Video",
					onClick: () => api.block("video")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu$1, {
					icon: ListChecks,
					label: "Multilevel List",
					children: [
						["decimal", "1. 1.1"],
						["upper-roman", "I. II."],
						["lower-alpha", "a. b."]
					].map(([t, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						onSelect: () => listStyle(t, true),
						children: l
					}, t))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: ListOrdered,
					label: "Numbered List",
					on: state["ol"],
					onClick: () => exec("insertOrderedList")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu$1, {
					label: "Numbering Style",
					children: [
						["decimal", "1, 2, 3"],
						["lower-alpha", "a, b, c"],
						["upper-alpha", "A, B, C"],
						["lower-roman", "i, ii, iii"],
						["devanagari", "१, २, ३"]
					].map(([t, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						onSelect: () => listStyle(t, true),
						children: l
					}, t))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: List,
					label: "Bulleted List",
					on: state["ul"],
					onClick: () => exec("insertUnorderedList")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu$1, {
					label: "Bullet Style",
					children: [
						["disc", "● Filled"],
						["circle", "○ Hollow"],
						["square", "■ Square"]
					].map(([t, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						onSelect: () => listStyle(t, false),
						children: l
					}, t))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: ListIndentIncrease,
					label: "Increase Indent",
					onClick: () => exec("indent")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: ListIndentDecrease,
					label: "Decrease Indent",
					onClick: () => exec("outdent")
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-0.5 border-t border-border/60 px-2 py-1.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu$1, {
					label: "Paragraph Style",
					text: fmt,
					wide: true,
					children: FORMATS.map(([t, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						onSelect: () => exec("formatBlock", `<${t}>`),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: t.startsWith("h") ? `font-bold ${[
								"text-2xl",
								"text-xl",
								"text-lg",
								"text-base",
								"text-sm",
								"text-xs"
							][Number(t.charAt(1)) - 1] ?? ""}` : "",
							children: l
						})
					}, t))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Menu$1, {
					label: "Font",
					text: font,
					wide: true,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel, {
							className: "text-[11px] text-muted-foreground",
							children: "Built-in fonts"
						}),
						FONTS.map(([l, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
							onSelect: () => api.styleSelection("fontFamily", v),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								style: { fontFamily: v },
								children: l
							})
						}, l)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel, {
							className: "text-[11px] text-muted-foreground",
							children: "Uploaded fonts"
						}),
						customFonts.length ? customFonts.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
							onSelect: () => api.styleSelection("fontFamily", fontStack(f.name)),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								style: { fontFamily: fontStack(f.name) },
								children: [f.name, " — नमस्ते"]
							})
						}, f.name)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "px-2 py-1.5 text-xs text-muted-foreground",
							children: "Upload fonts in Settings → Fonts."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu$1, {
					label: "Font Size",
					text: size,
					narrow: true,
					children: SIZES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						onSelect: () => api.styleSelection("fontSize", s),
						children: s.replace("px", "")
					}, s))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pop, {
					icon: Baseline,
					label: "Text Color",
					chevron: true,
					children: (close) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColorGrid, {
						close,
						onPick: (c) => exec("foreColor", c)
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pop, {
					icon: Highlighter,
					label: "Highlight Color",
					chevron: true,
					children: (close) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColorGrid, {
						close,
						onPick: (c) => exec("hiliteColor", c)
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Bold,
					label: "Bold (Ctrl+B)",
					on: state["bold"],
					onClick: () => exec("bold")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Italic,
					label: "Italic (Ctrl+I)",
					on: state["italic"],
					onClick: () => exec("italic")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Underline,
					label: "Underline (Ctrl+U)",
					on: state["underline"],
					onClick: () => exec("underline")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Strikethrough,
					label: "Strikethrough",
					on: state["strikeThrough"],
					onClick: () => exec("strikeThrough")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Subscript,
					label: "Subscript",
					on: state["subscript"],
					onClick: () => exec("subscript")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Superscript,
					label: "Superscript",
					on: state["superscript"],
					onClick: () => exec("superscript")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Code,
					label: "Inline Code",
					onClick: () => {
						const t = window.getSelection()?.toString();
						if (t) insert(`<code>${t.replace(/</g, "&lt;")}</code>`);
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Menu$1, {
					icon: state["center"] ? TextAlignCenter : state["right"] ? TextAlignEnd : state["full"] ? TextAlignJustify : TextAlignStart,
					label: "Alignment",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
							onSelect: () => exec("justifyLeft"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAlignStart, { className: "mr-2 h-4 w-4" }), "Align Left"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
							onSelect: () => exec("justifyCenter"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAlignCenter, { className: "mr-2 h-4 w-4" }), "Align Center"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
							onSelect: () => exec("justifyRight"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAlignEnd, { className: "mr-2 h-4 w-4" }), "Align Right"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
							onSelect: () => exec("justifyFull"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAlignJustify, { className: "mr-2 h-4 w-4" }), "Justify"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu$1, {
					icon: ArrowUpDown,
					label: "Line Spacing",
					children: [
						"1",
						"1.2",
						"1.5",
						"1.75",
						"2",
						"2.5"
					].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						onSelect: () => api.lineSpacing(v),
						children: v
					}, v))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu$1, {
					icon: LayoutTemplate,
					label: "Blocks & Templates",
					children: [
						["Media", [
							"image",
							"grid",
							"gallery",
							"video",
							"youtube"
						]],
						["Text & Notices", [
							"dropcap",
							"note",
							"info",
							"success",
							"warning",
							"danger"
						]],
						["Structure", [
							"table",
							"toc",
							"accordion",
							"spoiler"
						]],
						["Links & Code", [
							"button",
							"download",
							"code",
							"codetabs"
						]]
					].map(([title, keys], gi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						gi > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel, {
							className: "text-[11px] text-muted-foreground",
							children: title
						}),
						keys.map((k) => {
							const b = BLOCKS.find((x) => x.key === k);
							return b ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
								onSelect: () => api.block(k),
								children: b.label
							}, k) : null;
						})
					] }, title))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: Eraser,
					label: "Clear Formatting",
					onClick: () => {
						exec("removeFormat");
						exec("formatBlock", "<p>");
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Menu$1, {
					icon: CaseSensitive,
					label: "Change Case (Latin)",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
							onSelect: () => api.transformCase("upper"),
							children: "UPPERCASE"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
							onSelect: () => api.transformCase("lower"),
							children: "lowercase"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
							onSelect: () => api.transformCase("title"),
							children: "Title Case"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sep, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
					icon: api.full ? Minimize2 : Maximize2,
					label: "Fullscreen (Esc to exit)",
					onClick: api.toggleFull
				})
			]
		})]
	});
}
var sanitizeHtml = (html) => purify_default.sanitize(html, {
	ALLOWED_TAGS: [
		"p",
		"br",
		"strong",
		"b",
		"em",
		"i",
		"u",
		"s",
		"sub",
		"sup",
		"mark",
		"h1",
		"h2",
		"h3",
		"h4",
		"h5",
		"h6",
		"ul",
		"ol",
		"li",
		"blockquote",
		"a",
		"img",
		"figure",
		"figcaption",
		"hr",
		"span",
		"div",
		"code",
		"pre",
		"table",
		"thead",
		"tbody",
		"tr",
		"th",
		"td",
		"iframe",
		"details",
		"summary",
		"video",
		"source"
	],
	ALLOWED_ATTR: [
		"href",
		"target",
		"rel",
		"src",
		"alt",
		"title",
		"class",
		"style",
		"loading",
		"id",
		"open",
		"allow",
		"allowfullscreen",
		"frameborder",
		"width",
		"height",
		"controls",
		"preload",
		"playsinline",
		"poster",
		"type"
	],
	ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|tel:|#|data:image\/)/i
});
/** Plain text (legacy posts) → paragraphs. */
var toHtml = (value) => {
	const raw = (value ?? "").trim();
	if (!raw) return "";
	if (/<\/?[a-z][\s\S]*>/i.test(raw)) return sanitizeHtml(raw);
	return raw.split(/\n{2,}/).filter(Boolean).map((p) => `<p>${p.replace(/\n/g, "<br />")}</p>`).join("");
};
/** Indents HTML one block per line for the code view. */
function formatHtml(html) {
	const blocks = "p|h[1-6]|ul|ol|li|blockquote|div|figure|figcaption|table|thead|tbody|tr|details|summary|pre|hr";
	const flat = html.replace(/>\s+</g, "><").replace(new RegExp(`(<\\/?(?:${blocks})\\b[^>]*>)`, "gi"), "\n$1\n");
	let depth = 0;
	const out = [];
	for (const raw of flat.split("\n")) {
		const line = raw.trim();
		if (!line) continue;
		const close = /^<\//.test(line);
		const open = new RegExp(`^<(?:${blocks})\\b`, "i").test(line) && !/^<hr/i.test(line) && !/\/>$/.test(line);
		if (close) depth = Math.max(0, depth - 1);
		out.push("  ".repeat(depth) + line);
		if (open && !close) depth++;
	}
	return out.join("\n");
}
var RichTextEditor = ({ value, onChange, label = "Post Content" }) => {
	const ref = (0, import_react.useRef)(null);
	const gutter = (0, import_react.useRef)(null);
	const [mode, setMode] = (0, import_react.useState)("visual");
	const [full, setFull] = (0, import_react.useState)(false);
	const editable = mode === "visual";
	(0, import_react.useEffect)(() => {
		if (!editable || !ref.current) return;
		if (ref.current.innerHTML !== value) ref.current.innerHTML = value || "";
	}, [value, editable]);
	(0, import_react.useEffect)(() => {
		if (!full) return;
		const onKey = (e) => e.key === "Escape" && setFull(false);
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [full]);
	const saved = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const onSel = () => {
			const sel = window.getSelection();
			if (sel?.rangeCount && ref.current?.contains(sel.anchorNode)) saved.current = sel.getRangeAt(0).cloneRange();
		};
		document.addEventListener("selectionchange", onSel);
		return () => document.removeEventListener("selectionchange", onSel);
	}, []);
	const restore = () => {
		const el = ref.current;
		if (!el) return;
		el.focus();
		const sel = window.getSelection();
		if (saved.current && sel && !el.contains(sel.anchorNode)) {
			sel.removeAllRanges();
			sel.addRange(saved.current);
		}
	};
	const push = () => onChange(sanitizeHtml(ref.current?.innerHTML ?? ""));
	const exec = (cmd, arg) => {
		restore();
		document.execCommand("styleWithCSS", false, "true");
		document.execCommand(cmd, false, arg);
		push();
	};
	const styleSelection = (prop, v) => {
		restore();
		document.execCommand("styleWithCSS", false, "true");
		if (prop === "fontFamily") document.execCommand("fontName", false, v);
		else {
			document.execCommand("fontSize", false, "7");
			ref.current?.querySelectorAll("span[style*=\"xxx-large\"], font[size=\"7\"]").forEach((n) => {
				if (n.tagName === "FONT") {
					const s = document.createElement("span");
					s.innerHTML = n.innerHTML;
					n.replaceWith(s);
					s.style.fontSize = v;
				} else n.style.fontSize = v;
			});
		}
		push();
	};
	const transformCase = (m) => {
		restore();
		const t = window.getSelection()?.toString();
		if (!t) return;
		const out = m === "upper" ? t.toUpperCase() : m === "lower" ? t.toLowerCase() : t.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());
		exec("insertText", out);
	};
	const findReplace = (f, r, all) => {
		const el = ref.current;
		if (!el || !f) return 0;
		let n = 0;
		const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
		const nodes = [];
		while (walker.nextNode()) nodes.push(walker.currentNode);
		for (const t of nodes) {
			if (!all && n) break;
			const parts = t.data.split(f);
			if (parts.length < 2) continue;
			if (all) {
				n += parts.length - 1;
				t.data = parts.join(r);
			} else {
				n = 1;
				t.data = t.data.replace(f, r);
			}
		}
		if (n) push();
		return n;
	};
	const insert = (html) => exec("insertHTML", html);
	const block = async (key) => {
		const h = await BLOCKS.find((b) => b.key === key)?.build();
		if (h) insert(h);
	};
	const addLink = async () => {
		const text = window.getSelection()?.toString() ?? "";
		const f = await askForm({
			title: "Insert Link",
			submit: "Apply Link",
			fields: [
				{
					name: "url",
					label: "Link",
					type: "url",
					placeholder: "https://",
					required: true
				},
				...text ? [] : [{
					name: "text",
					label: "Link Text"
				}],
				{
					name: "tab",
					label: "Open in new tab",
					type: "checkbox"
				}
			]
		});
		if (!f) return;
		const rawUrl = (f["url"] ?? "").trim();
		const url = /^(https?:|mailto:|tel:|#)/i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
		const safe = url.replace(/"/g, "&quot;");
		const label = (text || f["text"] || url).replace(/</g, "&lt;");
		insert(`<a href="${safe}"${f["tab"] ? " target=\"_blank\" rel=\"noopener noreferrer\"" : ""}>${label}</a>`);
	};
	const stats = (0, import_react.useMemo)(() => {
		const text = (value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
		const words = text ? text.split(" ").length : 0;
		return {
			words,
			chars: text.length,
			minutes: Math.max(1, Math.round(words / 180))
		};
	}, [value]);
	const lineSpacing = (lh) => {
		let node = window.getSelection()?.anchorNode;
		while (node && node !== ref.current && !(node instanceof HTMLElement && /^(P|H\d|LI|BLOCKQUOTE|DIV)$/.test(node.tagName))) node = node.parentElement;
		if (node && node !== ref.current) {
			node.style.lineHeight = lh;
			push();
		}
	};
	const api = {
		exec,
		insert,
		block,
		addLink,
		styleSelection,
		transformCase,
		findReplace,
		lineSpacing: (lh) => {
			restore();
			lineSpacing(lh);
		},
		root: () => ref.current,
		full,
		toggleFull: () => setFull((v) => !v)
	};
	const copyHtml = async () => {
		await navigator.clipboard.writeText(value);
		toast.success("HTML copied.");
	};
	const lines = (0, import_react.useMemo)(() => Math.max(1, value.split("\n").length), [value]);
	const height = full ? "flex-1 min-h-0" : "min-h-[640px] lg:min-h-[780px]";
	const modes = [{
		key: "visual",
		label: "Visual",
		icon: PenLine
	}, {
		key: "html",
		label: "Code",
		icon: CodeXml
	}];
	const visualPane = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref,
		contentEditable: true,
		role: "textbox",
		"aria-multiline": "true",
		"aria-label": label,
		suppressContentEditableWarning: true,
		onInput: push,
		onBlur: push,
		onKeyDown: (e) => {
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				addLink();
			}
		},
		onPaste: (e) => {
			e.preventDefault();
			const html = e.clipboardData.getData("text/html");
			const text = e.clipboardData.getData("text/plain");
			document.execCommand("insertHTML", false, html ? sanitizeHtml(html) : text);
			push();
		},
		className: `ok-prose ok-editor-canvas px-5 py-5 text-[15px] focus:outline-hidden sm:px-8 ${full ? "h-full overflow-y-auto" : "min-h-[640px] lg:min-h-[780px]"}`
	});
	const codePane = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex bg-[hsl(var(--foreground)/0.03)] font-mono text-xs leading-6 ${full ? "h-full min-h-0 overflow-hidden" : "min-h-[640px] lg:min-h-[780px]"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref: gutter,
			"aria-hidden": true,
			className: "select-none overflow-hidden border-r border-border bg-secondary/60 px-2 py-3 text-right text-muted-foreground/70",
			children: Array.from({ length: lines }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: i + 1 }, i))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
			value,
			onChange: (e) => onChange(e.target.value),
			spellCheck: false,
			"aria-label": "HTML Content",
			wrap: "off",
			onScroll: (e) => {
				if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
			},
			className: `flex-1 resize-none bg-transparent px-3 py-3 text-foreground focus:outline-hidden ${full ? "h-full overflow-auto" : "min-h-[640px] lg:min-h-[780px] overflow-hidden [field-sizing:content]"}`
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs focus-within:border-accent/60 ${full ? "fixed inset-2 z-50 shadow-2xl sm:inset-4" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border bg-primary px-2 pt-1.5 text-primary-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "py-1.5 text-xs font-semibold",
					children: label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-1 flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex rounded-lg bg-primary-foreground/10 p-0.5",
						children: modes.map(({ key, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setMode(key),
							"aria-pressed": mode === key,
							className: `inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${mode === key ? "bg-card text-foreground shadow-xs" : "text-primary-foreground/85 hover:bg-primary-foreground/10"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
						}, key))
					}), mode === "html" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						title: "Fullscreen (Esc to exit)",
						"aria-label": "Fullscreen",
						onClick: () => setFull((v) => !v),
						className: "inline-flex h-7 w-7 items-center justify-center rounded-md text-primary-foreground/85 hover:bg-primary-foreground/10",
						children: full ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "h-4 w-4" })
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditorDialogHost, {}),
			editable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditorToolbar, { api }),
			mode === "html" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 border-b border-border bg-secondary px-3 py-2 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold text-muted-foreground",
						children: "HTML Code"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onChange(formatHtml(value)),
						className: "ml-auto inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 font-semibold hover:border-accent hover:text-accent",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "h-3.5 w-3.5" }), " Format"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: copyHtml,
						className: "inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 font-semibold hover:border-accent hover:text-accent",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), " Copy"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `${height} bg-background/60`,
				children: [mode === "visual" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `w-full bg-card ${full ? "h-full" : ""}`,
					children: visualPane
				}), mode === "html" && codePane]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border bg-secondary/60 px-3 py-1.5 text-[11px] text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: "text-foreground",
						children: stats.words
					}), " words"] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: "text-foreground",
						children: stats.chars
					}), " characters"] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"~",
						stats.minutes,
						" min read"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ml-auto hidden sm:inline",
						children: [mode === "visual" ? "Visual" : "Code", " editor"]
					})
				]
			})
		]
	});
};
//#endregion
export { sanitizeHtml as n, toHtml as r, RichTextEditor as t };
