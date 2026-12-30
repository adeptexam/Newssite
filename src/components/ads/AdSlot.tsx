import { useEffect, useMemo, useRef, useState } from "react";
import DOMPurify from "dompurify";
import { SLOT_INFO, demoAdImage, demoAdSize, slotOffKey, useSlotAds, type Ad } from "@/hooks/useAds";
import { adsenseSlotKey, useSiteSettings } from "@/hooks/useSettings";
import { logAdEvent } from "@/hooks/useAdStats";
import AdSenseUnit from "./AdSenseUnit";
import { adAspect } from "@/lib/adDimensions";
import { sanitizeHtml } from "@/lib/newsHtml";

interface Props {
  slot: string;
  /** "wide" = responsive banner, "box" = square-ish sidebar unit. */
  variant?: "wide" | "box" | undefined;
  className?: string | undefined;
}

/** One newsroom-uploaded banner, counting its own views and clicks. */
export const HouseAd = ({ ad, slot, variant }: { ad: Ad; slot: string; variant: "wide" | "box" }) => {
  const ref = useRef<HTMLElement>(null);
  const counted = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || counted.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !counted.current) {
          counted.current = true;
          logAdEvent(slot, "impression", ad.id);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ad.id, slot]);

  const safeHtml = useMemo(
    () => (ad.html ? typeof document === "undefined" ? sanitizeHtml(ad.html) : DOMPurify.sanitize(ad.html, { ADD_TAGS: ["iframe"], ADD_ATTR: ["allowfullscreen", "frameborder", "target", "loading"], FORBID_TAGS: ["script", "style", "form", "object", "embed"] }) : ""),
    [ad.html],
  );

  const body = ad.html ? (
    <div
      className="w-full [&_img]:w-full [&_img]:h-auto [&_iframe]:w-full [&_iframe]:max-w-full"
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  ) : ad.image_url ? (
    // Natural proportions, full width: no forced ratio, so banners never get grey side bars.
    <img
      src={ad.image_url}
      alt={ad.name}
      loading={slot === "popup" ? "eager" : "lazy"}
      width={ad.image_width ?? undefined}
      height={ad.image_height ?? undefined}
      style={{ aspectRatio: adAspect(ad.image_width, ad.image_height, SLOT_INFO[slot]?.aspect) }}
      className="block h-auto w-full bg-transparent"
    />
  ) : null;
  if (!body) return null;

  // Only a real web address becomes a link; everything else stays a plain picture.
  const href = adHref(ad.link_url);
  const isBox = SLOT_INFO[slot]?.ratio === "box" && slot !== "popup";

  return (
    <aside ref={ref} aria-label="विज्ञापन" className={`overflow-hidden rounded-md ${isBox ? "mx-auto w-full max-w-[336px]" : "w-full"}`}>
      {href && !ad.html ? (
        <a href={href} target="_blank" rel="noopener noreferrer sponsored" className="block cursor-pointer" onClick={() => logAdEvent(slot, "click", ad.id)}>
          {body}
        </a>
      ) : (
        <div className="cursor-default">{body}</div>
      )}
    </aside>
  );
};

/** Returns a safe http(s) link for an ad, or null when none was entered. */
export function adHref(url?: string | null | undefined): string | null {
  const v = url?.trim();
  if (!v) return null;
  try {
    const u = new URL(/^[a-z]+:\/\//i.test(v) ? v : `https://${v}`);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

/**
 * Renders whatever the newsroom placed in this advertising position, and
 * falls back to Google AdSense when the space is otherwise empty.
 * Nothing at all is rendered when neither is available.
 */
const AdSlot = ({ slot, variant = "wide", className = "" }: Props) => {
  const { data: ads = [], isLoading: adsLoading } = useSlotAds(slot);
  const { data: settings = {}, isLoading: settingsLoading } = useSiteSettings();
  const [dw, dh] = demoAdSize(slot);
  const [mw, mh] = demoAdSize(slot, true);
  // While loading, reserve the slot's catalogue ratio (the ratio real ads render at) so the page never jumps.

  if (adsLoading || settingsLoading) {
    return (
      <div className={`w-full ${className}`} aria-hidden="true">
        <div className="mx-auto w-full rounded-sm bg-muted/60" style={{ aspectRatio: SLOT_INFO[slot]?.aspect ?? "728/90", maxHeight: 600 }} />
      </div>
    );
  }

  const client = settings["adsense_client"]?.trim() ?? "";
  const unit = settings[adsenseSlotKey(slot)]?.trim() ?? "";
  const adsenseOn = settings["adsense_enabled"] === "true" && !!client && !!unit;

  if (settings[slotOffKey(slot)] === "true") return null;

  if (!ads.length) {
    if (!adsenseOn) {
      // Demo banner keeps the space visible until a real ad is uploaded.
      return (
        <div className={`w-full ${className}`}>
          <aside aria-label="विज्ञापन" className={`overflow-hidden rounded-md ${variant === "box" || SLOT_INFO[slot]?.ratio === "box" ? "mx-auto w-full max-w-[336px]" : "w-full"}`}>
            <picture>
              {/* Thin strips are unreadable on phones, so phones get the taller banner. */}
              <source media="(max-width: 639px)" srcSet={demoAdImage(slot, true)} width={mw} height={mh} />
              <img src={demoAdImage(slot)} width={dw} height={dh} alt="विज्ञापन" loading="lazy" className="block h-auto w-full bg-transparent" />
            </picture>
          </aside>
        </div>
      );
    }
    return (
      <div className={`w-full ${className}`}>
        <AdSenseUnit client={client} unit={unit} slot={slot} variant={variant} />
      </div>
    );
  }

  return (
    <div className={`w-full space-y-3 ${className}`}>
      {ads.map((ad) => (
        <HouseAd key={ad.id} ad={ad} slot={slot} variant={variant} />
      ))}
    </div>
  );
};

export default AdSlot;
