import { parseMenus,type MenuItem,type SiteMenus } from "./menus";
export type NamedMenu={id:string;name:string;items:MenuItem[]};
export type MenuCatalogue={version:2;menus:NamedMenu[];primary:string;footer:string};
export function parseMenuCatalogue(raw?:string|null):MenuCatalogue {
 try {const v=JSON.parse(raw??"null");if(v?.version===2&&Array.isArray(v.menus))return {version:2,primary:typeof v.primary==="string"?v.primary:"primary",footer:typeof v.footer==="string"?v.footer:"footer",menus:v.menus.flatMap((m:unknown)=>{if(!m||typeof m!=="object")return [];const r=m as Record<string,unknown>;if(typeof r["id"]!=="string"||typeof r["name"]!=="string")return [];return [{id:r["id"],name:r["name"],items:parseMenus(JSON.stringify({primary:r["items"]})).primary}];})};}catch{/* legacy */}
 const legacy=parseMenus(raw);return {version:2,primary:"primary",footer:"footer",menus:[{id:"primary",name:"Header menu",items:legacy.primary},{id:"footer",name:"Footer menu",items:legacy.footer}]};
}
export function catalogueMenus(raw?:string|null,headerId?:string,footerId?:string):SiteMenus {const c=parseMenuCatalogue(raw);return {primary:c.menus.find(m=>m.id===(headerId??c.primary))?.items??[],footer:c.menus.find(m=>m.id===(footerId??c.footer))?.items??[]};}
/** True for the older saved format that held several named menus. */
export const isMenuCatalogue=(raw?:string|null):boolean=>{try{return JSON.parse(raw??"null")?.version===2;}catch{return false;}};
