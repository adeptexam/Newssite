import { z } from "zod";
import { isSafeMenuUrl } from "./menus";
import { parseLayoutOptions, type LayoutOptions } from "./siteLayouts";

export const HEADER_PRESETS = [
  { id: "classic", name: "Default", layout: "classic" }, { id: "transparent", name: "Transparent", layout: "split" },
  { id: "centered", name: "Centered Logo", layout: "classic" }, { id: "minimal", name: "Minimal", layout: "compact" },
  { id: "sticky", name: "Sticky", layout: "compact" }, { id: "announcement", name: "Announcement Bar", layout: "live" },
  { id: "two-level", name: "Two-Level Navigation", layout: "portal" }, { id: "split", name: "Split Navigation", layout: "split" },
  { id: "corporate", name: "Modern Corporate", layout: "portal" }, { id: "custom", name: "Custom", layout: "hero" },
  { id: "live", name: "Breaking / Live", layout: "live" }, { id: "hero", name: "Hero Masthead", layout: "hero" },
] as const;
export const FOOTER_PRESETS = [
  { id: "classic", name: "Standard", layout: "classic" }, { id: "multi", name: "Multi-Column", layout: "classic" },
  { id: "minimal", name: "Minimal", layout: "compact" }, { id: "dark", name: "Dark Corporate", layout: "brand" },
  { id: "newsletter", name: "News Alerts", layout: "newsletter" }, { id: "centered", name: "Centered", layout: "centered" },
  { id: "extended", name: "Extended", layout: "rich" }, { id: "custom", name: "Custom", layout: "brand" },
] as const;
const safeUrl = z.string().max(4096).refine(v => !v || isSafeMenuUrl(v), "Use a safe site path or http(s) address.");
const device = z.object({ logoWidth: z.number().min(32).max(560), logoHeight: z.number().min(24).max(160), spacing: z.number().min(0).max(64), alignment: z.enum(["left","center","right"]) });
export const appearanceConfigSchema = z.object({
  preset: z.string().max(40), menuId: z.string().max(80).default("primary"), mobileMenuId: z.string().max(80).default("primary"),
  logo: safeUrl.default(""), mobileLogo: safeUrl.default(""), alternateLogo: safeUrl.default(""),
  fullWidth: z.boolean().default(false), maxWidth: z.number().min(640).max(1920).default(1280),
  sticky: z.boolean().default(true), transparent: z.boolean().default(false), hideOnScroll: z.boolean().default(false),
  announcement: z.string().max(300).default(""), ctaLabel: z.string().max(80).default(""), ctaUrl: safeUrl.default(""),
  social: z.boolean().default(false), tone: z.enum(["paper","brand","ink"]).default("paper"),
  treatment: z.enum(["solid","gradient","image"]).default("solid"), backgroundImage: safeUrl.default(""),
  border: z.boolean().default(true), shadow: z.boolean().default(false), radius: z.number().min(0).max(8).default(0),
  dropdown: z.enum(["hover","click"]).default("hover"), animation: z.enum(["none","fade"]).default("fade"),
  columns: z.number().int().min(1).max(5).default(4), description: z.string().max(1000).default(""), html: z.string().max(20000).default(""),
  customClass: z.enum(["","appearance-dense","appearance-airy"]).default(""),
  options: z.object({ headerDate:z.boolean(),headerSearch:z.boolean(),headerAlerts:z.boolean(),headerAccount:z.boolean(),headerDashboard:z.boolean(),footerCategories:z.boolean(),footerLinks:z.boolean(),footerSocial:z.boolean(),footerContact:z.boolean(),footerCopyright:z.string().max(500) }),
  desktop: device, tablet: device, mobile: device,
});
export type AppearanceConfig = z.infer<typeof appearanceConfigSchema>;
export type AppearanceTemplate = { id:string;name:string;kind:"header"|"footer";draft:AppearanceConfig;published:AppearanceConfig|null;version:number;updated_at:string };
export const conditionSchema = z.object({ type:z.enum(["global","home","path","post","posts","page","pages","category","archive","search","notfound"]), value:z.string().max(300).default("") });
export type AppearanceCondition = z.infer<typeof conditionSchema>;
export const ruleSchema = z.object({ name:z.string().trim().min(1).max(120),conditions:z.array(conditionSchema).min(1).max(30),exclusions:z.array(conditionSchema).max(30),header_id:z.string().uuid().nullable(),footer_id:z.string().uuid().nullable(),priority:z.number().int().min(-10000).max(10000),active:z.boolean() }).refine(v=>!!v.header_id||!!v.footer_id,"Select a header or footer.");
export type AppearanceRule = z.infer<typeof ruleSchema> & { id:string;version:number };
export type AppearanceContext = { path:string;kind:"home"|"post"|"page"|"category"|"archive"|"search"|"notfound"|"other";slug?:string|undefined;category?:string|undefined;categories?:string[]|undefined };
export const CONDITION_TYPES: {type:AppearanceCondition["type"];label:string}[] = [{type:"global",label:"Entire website"},{type:"home",label:"Homepage"},{type:"path",label:"Exact site path"},{type:"posts",label:"All news stories"},{type:"post",label:"Individual story slug"},{type:"pages",label:"All pages"},{type:"page",label:"Individual page slug"},{type:"category",label:"Category slug or ID"},{type:"archive",label:"News archives"},{type:"search",label:"Search results"},{type:"notfound",label:"404 page"}];
export function defaultAppearance(kind:"header"|"footer",preset="classic"):AppearanceConfig {
  return appearanceConfigSchema.parse({preset,menuId:kind==="header"?"primary":"footer",mobileMenuId:"primary",transparent:preset==="transparent",sticky:true,options:parseLayoutOptions(),desktop:{logoWidth:160,logoHeight:80,spacing:16,alignment:"center"},tablet:{logoWidth:120,logoHeight:64,spacing:12,alignment:"center"},mobile:{logoWidth:88,logoHeight:48,spacing:8,alignment:"center"}});
}
export function appearanceLayout(kind:"header"|"footer",preset:string) { return (kind==="header"?HEADER_PRESETS:FOOTER_PRESETS).find(p=>p.id===preset)?.layout ?? "classic"; }
export function contextFromPath(path:string):AppearanceContext {
  if(path==="/") return {path,kind:"home"};
  const [,prefix,slug] = path.split("/");
  if(prefix==="post") return {path,kind:"post",slug};
  if(prefix==="category") return {path,kind:"category",slug,category:slug};
  if(prefix==="page") return {path,kind:"page",slug};
  if(["about","contact","advertise","privacy","terms"].includes(prefix??"")) return {path,kind:"page",slug:prefix};
  if(prefix==="latest"||prefix==="author") return {path,kind:"archive"};
  if(prefix==="search") return {path,kind:"search"};
  return {path,kind:"other"};
}
export function conditionScore(c:AppearanceCondition,ctx:AppearanceContext):number {
  switch(c.type){
    case "global":return 1;
    case "path":return c.value===ctx.path?5:0;
    case "post":return ctx.kind==="post"&&c.value===ctx.slug?5:0;
    case "page":return ctx.kind==="page"&&c.value===ctx.slug?5:0;
    case "home":return ctx.kind==="home"?5:0;
    case "posts":return ctx.kind==="post"?4:0;
    case "pages":return ctx.kind==="page"?4:0;
    case "category":return c.value===ctx.category||ctx.categories?.includes(c.value)?3:0;
    case "archive":return ["archive","category"].includes(ctx.kind)?2:0;
    case "search":return ctx.kind==="search"?4:0;
    case "notfound":return ctx.kind==="notfound"?4:0;
  }
}
export function resolveAppearance(ctx:AppearanceContext,rules:AppearanceRule[],templates:{id:string;kind:string;config:AppearanceConfig}[]) {
  const ranked=rules.filter(r=>r.active&&!r.exclusions.some(c=>conditionScore(c,ctx)>0)).map(r=>({r,score:Math.max(0,...r.conditions.map(c=>conditionScore(c,ctx)))})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||b.r.priority-a.r.priority||a.r.id.localeCompare(b.r.id));
  const slot=(kind:"header"|"footer")=>ranked.flatMap(({r})=>{const t=templates.find(t=>t.id===(kind==="header"?r.header_id:r.footer_id)&&t.kind===kind);return t?[t]:[];})[0];
  return {header:slot("header"),footer:slot("footer")};
}
export const copyrightText=(value:string,year:number,brand:string)=>value.replaceAll("{year}",String(year)).replaceAll("{brand}",brand);
export type AppearanceOptions = LayoutOptions;