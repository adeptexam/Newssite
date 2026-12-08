import { useEffect,useRef,useState,type ReactNode } from "react";
import { useResolvedAppearance } from "@/hooks/useAppearance";
import { useBrand } from "@/hooks/useBrand";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { sanitizeHtml } from "./RichTextEditor";
import { isSafeMenuUrl } from "@/lib/menus";
export default function AppearanceFrame({kind,children}:{kind:"header"|"footer";children:ReactNode}){
 const config=useResolvedAppearance(kind);const brand=useBrand();const ref=useRef<HTMLDivElement>(null);const [hidden,setHidden]=useState(false);
 useEffect(()=>{if(!config||!ref.current)return;const el=ref.current;const set=(name:string,v:string)=>el.style.setProperty(name,v);
  for(const device of ["desktop","tablet","mobile"] as const){const d=config[device];set(`--appearance-${device}-logo-width`,`${d.logoWidth}px`);set(`--appearance-${device}-logo-height`,`${d.logoHeight}px`);set(`--appearance-${device}-spacing`,`${d.spacing}px`);}
  set("--appearance-width",config.fullWidth?"100%":`${config.maxWidth}px`);set("--appearance-radius",`${config.radius}px`);set("--appearance-columns",String(config.columns));
  set("--appearance-image",config.backgroundImage&&isSafeMenuUrl(config.backgroundImage)?`url(${JSON.stringify(config.backgroundImage)})`:"none");
 },[config]);
 useEffect(()=>{if(!config?.hideOnScroll||kind!=="header")return;let y=window.scrollY;const scroll=()=>{setHidden(window.scrollY>y&&window.scrollY>180);y=window.scrollY;};window.addEventListener("scroll",scroll,{passive:true});return()=>window.removeEventListener("scroll",scroll);},[config?.hideOnScroll,kind]);
 if(!config)return <>{children}</>;
 const social=config.social&&kind==="header"?<nav className="flex flex-wrap justify-center gap-4" aria-label="सामाजिक सञ्जाल">{brand.socials.map(s=><a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>)}</nav>:null;
 return <div ref={ref} data-appearance-kind={kind} data-tone={config.tone} data-treatment={config.treatment} data-transparent={config.transparent} data-sticky={config.sticky} data-border={config.border} data-shadow={config.shadow} data-hidden={hidden} data-dropdown={config.dropdown} data-animation={config.animation} data-align={config.desktop.alignment} data-tablet-align={config.tablet.alignment} data-mobile-align={config.mobile.alignment} className={`appearance-frame ${config.customClass}`}>
  {kind==="header"&&config.announcement&&<div className="appearance-announcement px-4 py-2 text-center text-sm">{config.announcement}</div>}
  {children}
  {(social||(config.ctaLabel&&config.ctaUrl))&&<div className="appearance-actions flex flex-wrap items-center justify-center gap-4 px-4 py-2">{social}{config.ctaLabel&&config.ctaUrl&&<Button asChild size="sm"><Link to={config.ctaUrl}>{config.ctaLabel}</Link></Button>}</div>}
  {kind==="footer"&&(config.description||config.html)&&<section className="appearance-content mx-auto max-w-5xl px-4 py-6">{config.description&&<p>{config.description}</p>}{config.html&&<div dangerouslySetInnerHTML={{__html:sanitizeHtml(config.html)}}/>}</section>}
 </div>;
}