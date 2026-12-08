import { describe,it,expect } from "vitest";
import { defaultAppearance,resolveAppearance,contextFromPath,type AppearanceRule } from "../src/lib/appearance";
const templates=[{id:"h1",kind:"header",config:defaultAppearance("header")},{id:"h2",kind:"header",config:defaultAppearance("header","sticky")},{id:"f1",kind:"footer",config:defaultAppearance("footer")}];
const rule=(id:string,patch:Partial<AppearanceRule>):AppearanceRule=>({id,name:id,version:1,conditions:[{type:"global",value:""}],exclusions:[],header_id:"h1",footer_id:"f1",active:true,priority:0,...patch});
describe("appearance assignments",()=>{
 it("exact pages beat content types even with lower priority",()=>{expect(resolveAppearance(contextFromPath("/about"),[rule("global",{priority:999}),rule("exact",{header_id:"h2",conditions:[{type:"page",value:"about"}],priority:-99})],templates).header?.id).toBe("h2");});
 it("resolves footer separately from a header-only exact match",()=>{const out=resolveAppearance(contextFromPath("/"),[rule("global",{}),rule("home",{header_id:"h2",footer_id:null,conditions:[{type:"home",value:""}]})],templates);expect(out.header?.id).toBe("h2");expect(out.footer?.id).toBe("f1");});
 it("exclusions invalidate only their rule",()=>{expect(resolveAppearance(contextFromPath("/about"),[rule("a",{exclusions:[{type:"page",value:"about"}]}),rule("b",{header_id:"h2"})],templates).header?.id).toBe("h2");});
 it("skips inactive and unpublished references",()=>{expect(resolveAppearance(contextFromPath("/"),[rule("a",{active:false}),rule("b",{header_id:"missing",footer_id:null})],templates).header).toBeUndefined();});
 it("priority then stable IDs break equal-specificity ties",()=>{expect(resolveAppearance(contextFromPath("/"),[rule("z",{header_id:"h2",priority:10}),rule("a",{priority:10})],templates).header?.id).toBe("h1");});
 it("content types precede categories, which precede archives",()=>{const ctx={...contextFromPath("/post/story"),category:"politics"};expect(resolveAppearance(ctx,[rule("category",{conditions:[{type:"category",value:"politics"}],header_id:"h2"}),rule("posts",{conditions:[{type:"posts",value:""}]})],templates).header?.id).toBe("h1");});
});