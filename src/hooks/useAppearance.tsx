import { createContext,useContext,useEffect,useState,type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useLocation } from "@/lib/router-compat";
import { useAuth } from "@/hooks/useAuth";
import { appearanceConfigSchema,contextFromPath,resolveAppearance,type AppearanceConfig,type AppearanceContext,type AppearanceRule } from "@/lib/appearance";
export const APPEARANCE_PREVIEW_KEY="ronb:appearance-preview";
const Context=createContext<{header:AppearanceConfig|undefined;footer:AppearanceConfig|undefined}>({header:undefined,footer:undefined});
export function useResolvedAppearance(kind:"header"|"footer"){return useContext(Context)[kind];}
export function AppearanceProvider({children,content}:{children:ReactNode;content?:Partial<AppearanceContext>|undefined}){
 const location=useLocation();
 const {data}=useQuery({queryKey:["published-appearance"],queryFn:async()=>{
  const [templates,rules]=await Promise.all([supabase.rpc("published_appearance"),supabase.from("appearance_rules").select("*").eq("active",true)]);
  if(templates.error||rules.error)throw templates.error??rules.error;
  return {templates:(templates.data??[]).flatMap((t: {id?: string; kind?: string; config?: unknown})=>{const parsed=appearanceConfigSchema.safeParse(t.config);return parsed.success&&t.id&&t.kind?[{id:t.id,kind:t.kind,config:parsed.data}]:[];}),rules:(rules.data??[]) as unknown as AppearanceRule[]};
 },staleTime:60000});
 const [preview,setPreview]=useState<{kind:"header"|"footer";config:AppearanceConfig}|null>(null);
 const {isAdmin}=useAuth();
 useEffect(()=>{if(!isAdmin||!new URLSearchParams(window.location.search).has("appearancePreview")){setPreview(null);return;}
  let last="";
  const read=()=>{const raw=sessionStorage.getItem(APPEARANCE_PREVIEW_KEY)??"";if(raw===last)return;last=raw;try{const value=JSON.parse(raw||"null");const parsed=appearanceConfigSchema.safeParse(value?.config);setPreview(parsed.success&&(value.kind==="header"||value.kind==="footer")?{kind:value.kind,config:parsed.data}:null);}catch{setPreview(null);}};
  read();const timer=window.setInterval(read,500);return()=>window.clearInterval(timer);
 },[isAdmin,location.pathname]);
 const resolved=resolveAppearance({...contextFromPath(location.pathname),...content},data?.rules??[],data?.templates??[]);
 return <Context.Provider value={{header:preview?.kind==="header"?preview.config:resolved.header?.config,footer:preview?.kind==="footer"?preview.config:resolved.footer?.config}}>{children}</Context.Provider>;
}