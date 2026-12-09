import { _ as lazyRouteComponent, v as createFileRoute } from "./_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_slug-CyLkMfON.js
var $$splitComponentImporter = () => import("./_slug-Co_z5urf.mjs");
var Route = createFileRoute("/page/$slug")({
	head: () => ({ meta: [
		{ title: "RONB Update" },
		{
			property: "og:type",
			content: "article"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
