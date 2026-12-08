import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { C as Trash2, en as Film } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { n as MediaLibraryDialog } from "./MediaDialogs-D9U6H0RZ.mjs";
import { t as StoryVideo } from "./StoryVideo-BOVbMIIR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/VideoField-1HXW-3Tj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Attach the story's own video: upload, pick from the library, or paste a YouTube / direct video link. */
function VideoField({ value, poster, onChange, disabled = false, hint }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			value ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryVideo, {
				url: value,
				poster,
				title: "Story video preview",
				className: "rounded-lg"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid aspect-video place-items-center rounded-lg border border-dashed border-border bg-secondary/50 text-center text-xs text-muted-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "mx-auto mb-1 h-7 w-7" }), "No video attached"] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					size: "sm",
					className: "flex-1",
					disabled,
					onClick: () => setOpen(true),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "h-4 w-4" }),
						" ",
						value ? "Replace Video" : "Add Video"
					]
				}), value && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					size: "sm",
					disabled,
					onClick: () => onChange(""),
					"aria-label": "Remove video",
					title: "Remove video",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: hint ?? "Upload MP4/WebM, choose from the library, or insert a YouTube link. Shown in Video News and at the top of the article."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MediaLibraryDialog, {
				open,
				opts: {
					kind: "video",
					title: "Story Video",
					button: "Use Video"
				},
				onDone: (r) => {
					setOpen(false);
					if (r?.[0]) onChange(r[0].url);
				}
			})
		]
	});
}
//#endregion
export { VideoField as t };
