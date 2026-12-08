import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { c as VideoOff, nt as Play } from "../_libs/lucide-react.mjs";
import { n as youtubeId } from "./editorBlocks-Cj9OgEsO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/StoryVideo-BOVbMIIR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Plays a story's own video (uploaded file, direct link or YouTube); shows a clear notice when none is attached. */
function StoryVideo({ url, poster, title, autoPlay = false, className = "" }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [started, setStarted] = (0, import_react.useState)(autoPlay);
	const yt = url ? youtubeId(url) : null;
	const box = `relative aspect-video w-full overflow-hidden bg-foreground ${className}`;
	if (!url || failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `${box} grid place-items-center`,
		role: "status",
		children: [poster && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: poster,
			alt: "",
			className: "absolute inset-0 h-full w-full object-cover opacity-25"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex flex-col items-center gap-2 px-6 text-center text-background",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoOff, { className: "h-10 w-10 opacity-80" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-lg font-bold",
					children: "भिडियो उपलब्ध छैन"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-background/70",
					children: failed ? "यो भिडियो अहिले चलाउन सकिएन।" : "यो समाचारमा भिडियो थपिएको छैन।"
				})
			]
		})]
	});
	if (yt) {
		if (!started) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setStarted(true),
			"aria-label": `भिडियो हेर्नुहोस्: ${title}`,
			className: `${box} group`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: poster || `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`,
				alt: "",
				className: "h-full w-full object-cover"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute inset-0 grid place-items-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid h-16 w-16 place-items-center rounded-full bg-accent text-accent-foreground shadow-lg transition-transform group-hover:scale-110",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "ml-1 h-7 w-7 fill-current" })
				})
			})]
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: box,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`,
				title,
				allow: "autoplay; encrypted-media; picture-in-picture",
				allowFullScreen: true,
				className: "h-full w-full"
			})
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
		src: url,
		poster: poster ?? void 0,
		controls: true,
		autoPlay,
		playsInline: true,
		preload: "metadata",
		onError: () => setFailed(true),
		className: `${box} object-contain`
	}, url);
}
//#endregion
export { StoryVideo as t };
