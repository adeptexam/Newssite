import { useEffect } from "react";
import { useLocation } from "@/lib/router-compat";
import { useBrand } from "@/hooks/useBrand";
import { useSiteSettings } from "@/hooks/useSettings";

/** Finds or creates one tag in <head> so settings can update it live. */
function headTag(selector: string, create: () => HTMLElement) {
  let el = document.head.querySelector(selector) as HTMLElement | null;
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  return el;
}

const meta = (attr: "name" | "property", key: string) =>
  headTag(`meta[${attr}="${key}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute(attr, key);
    return m;
  });

/** Applies brand details, favicon, share image and Google services from settings. */
const BrandMetadata = () => {
  const { pathname } = useLocation();
  const brand = useBrand();
  const { data: s = {} } = useSiteSettings();
  const gscVerification = s["gsc_verification"];
  const gaEnabled = s["ga_enabled"];
  const gaId = s["ga_id"];

  useEffect(() => {
    if (pathname.startsWith("/post/")) return;
    const section = pathname.startsWith("/admin") ? "न्यूजरूम" : pathname === "/auth" ? "पाठक खाता" : pathname === "/search" ? "समाचार खोज" : pathname === "/latest" ? "ताजा अपडेट" : "नेपाली समाचार र अपडेट";
    document.title = `${brand.name} — ${section}`;
    meta("name", "description").setAttribute("content", brand.description);
    meta("property", "og:title").setAttribute("content", document.title);
    meta("property", "og:description").setAttribute("content", brand.description);
    meta("property", "og:type").setAttribute("content", "website");
  }, [pathname, brand.name, brand.description]);

  useEffect(() => {
    headTag('link[rel="icon"]', () => Object.assign(document.createElement("link"), { rel: "icon" })).setAttribute("href", brand.favicon);
    if (!pathname.startsWith("/post/")) meta("property", "og:image").setAttribute("content", brand.ogImage);
  }, [brand.favicon, brand.ogImage, pathname]);

  // Google Search Console ownership tag.
  useEffect(() => {
    const code = gscVerification?.trim();
    const existing = document.head.querySelector('meta[name="google-site-verification"]');
    if (!code) return void existing?.remove();
    meta("name", "google-site-verification").setAttribute("content", code.replace(/.*content=["']?([^"'\s>]+).*/i, "$1"));
  }, [gscVerification]);

  // Google Analytics 4.
  useEffect(() => {
    const id = gaId?.trim();
    if (gaEnabled !== "true" || !/^G-[A-Z0-9]+$/i.test(id ?? "") || document.getElementById("ga4-src")) return;
    const src = document.createElement("script");
    src.id = "ga4-src";
    src.async = true;
    src.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.appendChild(src);
    const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    // eslint-disable-next-line prefer-rest-params
    w.gtag = function gtag() { w.dataLayer.push(arguments); };
    w.gtag("js", new Date());
    w.gtag("config", id);
  }, [gaEnabled, gaId]);

  // Report in-app page changes to Analytics.
  useEffect(() => {
    const w = window as unknown as { gtag?: ((...a: unknown[]) => void) | undefined };
    if (gaEnabled === "true" && w.gtag) w.gtag("event", "page_view", { page_path: pathname });
  }, [pathname, gaEnabled]);

  return null;
};

export default BrandMetadata;
