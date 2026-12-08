import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { appearanceConfigSchema, ruleSchema } from "./appearance";

export const saveAppearance = createServerFn({method:"POST"}).middleware([requireSupabaseAuth])
 .inputValidator((input:unknown)=>z.object({id:z.string().uuid().optional(),version:z.number().int().optional(),name:z.string().trim().min(1).max(120),kind:z.enum(["header","footer"]),config:appearanceConfigSchema,action:z.enum(["draft","publish","unpublish","delete"])}).parse(input))
 .handler(async({data,context})=>{
  const {supabase,userId}=context;
  const [admin,superadmin]=await Promise.all([supabase.rpc("has_role",{_user_id:userId,_role:"admin"}),supabase.rpc("has_role",{_user_id:userId,_role:"superadmin"})]);
  if(!admin.data&&!superadmin.data) throw new Error("Only administrators can manage designs.");
  const config={...data.config,html:data.config.html};
  if(data.action==="delete"){
   if(!data.id) throw new Error("Select a saved design.");
   const {error}=await supabase.from("appearance_templates").delete().eq("id",data.id).eq("version",data.version??0);if(error)throw error;return {ok:true};
  }
  const values={name:data.name,kind:data.kind,draft:config,...(data.action==="publish"?{published:config}:data.action==="unpublish"?{published:null}:{})};
  const result=data.id?await supabase.from("appearance_templates").update(values).eq("id",data.id).eq("version",data.version??0).select("id").single():await supabase.from("appearance_templates").insert(values).select("id").single();
  if(result.error)throw new Error("Design not saved. It may have changed in another tab; reopen it and try again.");return {ok:true,id:result.data.id};
 });
export const saveAppearanceRule=createServerFn({method:"POST"}).middleware([requireSupabaseAuth])
 .inputValidator((input:unknown)=>z.object({id:z.string().uuid().optional(),version:z.number().int().optional(),rule:ruleSchema,remove:z.boolean().default(false)}).parse(input))
 .handler(async({data,context})=>{
  const {supabase,userId}=context;
  const [admin,superadmin]=await Promise.all([supabase.rpc("has_role",{_user_id:userId,_role:"admin"}),supabase.rpc("has_role",{_user_id:userId,_role:"superadmin"})]);
  if(!admin.data&&!superadmin.data)throw new Error("Only administrators can assign designs.");
  for(const [kind,id] of [["header",data.rule.header_id],["footer",data.rule.footer_id]] as const){if(!id)continue;const {data:t}=await supabase.from("appearance_templates").select("kind,published").eq("id",id).single();if(!t||t.kind!==kind||(data.rule.active&&!t.published))throw new Error("Active assignments require a published design of the matching type.");}
  const result=data.remove&&data.id?await supabase.from("appearance_rules").delete().eq("id",data.id).eq("version",data.version??0).select("id").single():data.id?await supabase.from("appearance_rules").update(data.rule).eq("id",data.id).eq("version",data.version??0).select("id").single():await supabase.from("appearance_rules").insert(data.rule).select("id").single();
  if(result.error)throw new Error("Assignment not saved. Reopen it and check the selected designs.");return {ok:true};
 });