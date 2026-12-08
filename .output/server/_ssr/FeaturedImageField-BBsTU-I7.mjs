import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as supabase } from "./client-BqXUOM6H.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { C as Trash2, Dt as LoaderCircle, Ht as ImagePlus, Vt as Images, Y as RefreshCw } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-B4q0NYSV.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as MediaLibraryDialog } from "./MediaDialogs-D9U6H0RZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/FeaturedImageField-BBsTU-I7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function FeaturedImageField({ value, onChange, disabled = false, onBusyChange }) {
	const { user } = useAuth();
	const input = (0, import_react.useRef)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [lib, setLib] = (0, import_react.useState)(false);
	const upload = async (file) => {
		if (!file || !user || disabled || busy) return;
		if (![
			"image/jpeg",
			"image/png",
			"image/webp",
			"image/gif"
		].includes(file.type)) {
			toast.error("Choose a JPG, PNG, WebP or GIF image.");
			return;
		}
		if (!file.size || file.size > 8388608) {
			toast.error("Choose a non-empty image no larger than 8 MB.");
			return;
		}
		setBusy(true);
		onBusyChange(true);
		const extension = {
			"image/jpeg": "jpg",
			"image/png": "png",
			"image/webp": "webp",
			"image/gif": "gif"
		}[file.type];
		const path = `media/${user.id}/${crypto.randomUUID()}.${extension}`;
		let uploaded = false;
		try {
			const { error } = await supabase.storage.from("site-assets").upload(path, file, { contentType: file.type });
			if (error) throw error;
			uploaded = true;
			const { data, error: signingError } = await supabase.storage.from("site-assets").createSignedUrl(path, 31536e4);
			if (signingError || !data?.signedUrl) throw signingError ?? /* @__PURE__ */ new Error("Unable to create the image URL.");
			onChange(data.signedUrl);
			toast.success("Image ready. Save Changes to apply it.");
		} catch {
			if (uploaded) await supabase.storage.from("site-assets").remove([path]);
			toast.error("Image upload failed. Please try again.");
		} finally {
			setBusy(false);
			onBusyChange(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "aspect-[16/9] overflow-hidden rounded-lg border border-border bg-secondary/50 grid place-items-center",
				"aria-busy": busy,
				children: value ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: value,
					alt: "Featured image preview",
					className: "h-full w-full object-contain"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "h-8 w-8 text-muted-foreground" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: input,
				type: "file",
				accept: "image/jpeg,image/png,image/webp,image/gif",
				"aria-label": "Featured image file",
				hidden: true,
				onChange: (event) => {
					const file = event.target.files?.[0];
					event.target.value = "";
					upload(file);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						size: "sm",
						className: "flex-1",
						disabled: disabled || busy,
						onClick: () => input.current?.click(),
						children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : value ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "h-4 w-4" }), busy ? "Uploading…" : value ? "Replace Image" : "Upload Image"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						disabled: disabled || busy,
						onClick: () => setLib(true),
						title: "Choose from Media Library",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Images, { className: "h-4 w-4" }), " Library"]
					}),
					value && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						disabled: disabled || busy,
						onClick: () => onChange(""),
						"aria-label": "Remove featured image",
						title: "Remove featured image",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MediaLibraryDialog, {
				open: lib,
				opts: {
					kind: "image",
					title: "Featured Image",
					button: "Set Featured Image"
				},
				onDone: (r) => {
					setLib(false);
					if (r?.[0]) onChange(r[0].url);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "cursor-pointer text-xs font-semibold text-muted-foreground",
					children: "Edit Image URL"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "image",
					className: "mt-2 block text-xs text-muted-foreground",
					children: "Image URL"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "image",
					type: "url",
					value,
					maxLength: 4096,
					disabled: disabled || busy,
					onChange: (event) => onChange(event.target.value),
					placeholder: "https://…",
					className: "mt-1 w-full min-w-0 rounded-lg border border-border bg-card px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40"
				})
			] })
		]
	});
}
//#endregion
export { FeaturedImageField as t };
