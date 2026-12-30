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

/** Applies brand details, favicon, share image and Google services from settings. */
const BrandMetadata = () => {
  const { pathname } = useLocation();
  const brand = useBrand();
  const { data: s = {} } = useSiteSettings();
  const gscVerification = s["gsc_verification"];
  const gaEnabled = s["ga_enabled"];
  const gaId = s["ga_id"];

  useEffect(() => {
    headTag('link[rel="icon"]', () => Object.assign(document.createElement("link"), { rel: "icon" })).setAttribute("href", brand.favicon);
  }, [brand.favicon]);

  // Google Search Console ownership tag.
  useEffect(() => {
    // Never remove or reuse the tag the page head renders itself: React owns it, and removing it crashed the page.
    const code = gscVerification?.trim();
    const own = document.head.querySelector('meta[name="google-site-verification"][data-brand-meta]');
    if (!code) return void own?.remove();
    const value = code.replace(/.*content=["']?([^"'\s>]+).*/i, "$1");
    if (document.head.querySelector(`meta[name="google-site-verification"][content="${CSS.escape(value)}"]`)) return;
    const tag = own ?? headTag('meta[name="google-site-verification"][data-brand-meta]', () => {
      const m = document.createElement("meta");
      m.setAttribute("name", "google-site-verification");
      m.setAttribute("data-brand-meta", "");
      return m;
    });
    tag.setAttribute("content", value);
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

  useEffect(() => {
    if (gaEnabled !== "true") return;
    let active = true;
    void import("web-vitals").then(({ onCLS, onINP, onLCP }) => {
      const report = (metric: { name: string; value: number; id: string; rating: string }) => {
        if (!active) return;
        const w = window as unknown as { gtag?: (...args: unknown[]) => void };
        w.gtag?.("event", "web_vitals", { metric_name: metric.name, metric_value: metric.value, metric_id: metric.id, metric_rating: metric.rating, non_interaction: true });
      };
      onCLS(report); onINP(report); onLCP(report);
    });
    return () => { active = false; };
  }, [gaEnabled]);

  return null;
};

export default BrandMetadata;
