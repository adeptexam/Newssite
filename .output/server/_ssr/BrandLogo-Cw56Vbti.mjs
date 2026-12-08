import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { r as useBrand } from "./useBrand-gppoHEeU.mjs";
import { r as useResolvedAppearance } from "./useAppearance-R6_fieHD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BrandLogo-Cw56Vbti.js
var import_jsx_runtime = require_jsx_runtime();
var BrandLogo = ({ compact = false, footer = false }) => {
	const brand = useBrand();
	const appearance = useResolvedAppearance(footer ? "footer" : "header");
	const source = appearance?.logo || (footer ? brand.footerLogo : brand.logo);
	const mobileSource = appearance?.mobileLogo || source;
	const image = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
		media: "(max-width: 767px)",
		srcSet: mobileSource
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: appearance?.transparent && appearance.alternateLogo ? appearance.alternateLogo : source,
		alt: brand.name,
		className: "appearance-logo h-12 w-auto max-w-[min(72vw,320px)] object-contain"
	})] });
	if (appearance) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("picture", { children: image });
	if (compact) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: footer ? brand.footerLogo : brand.logo,
		alt: brand.name,
		className: "h-9 w-auto max-w-[160px] object-contain"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: footer ? brand.footerLogo : brand.logo,
		alt: brand.name,
		className: "h-12 w-auto max-w-[min(72vw,320px)] object-contain min-[380px]:h-14 sm:h-24 sm:max-w-[min(60vw,480px)] lg:h-28 lg:max-w-[560px]"
	});
};
//#endregion
export { BrandLogo as t };
