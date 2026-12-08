import { useEffect, useState } from "react";
import { useLocation } from "@/lib/router-compat";
import { X } from "lucide-react";
import { slotOffKey, useSlotAds } from "@/hooks/useAds";
import { useSiteSettings } from "@/hooks/useSettings";
import { HouseAd } from "./AdSlot";

const POPUP_KEY = "popup-ad-seen";
const DAY = 24 * 60 * 60 * 1000;

/** Once-a-day popup and a dismissible bottom banner; never shown inside the newsroom. */
const FloatingAds = () => {
  const { pathname, search } = useLocation();
  // Newsroom header/footer previews (?previewHeader=…) hide popup and sticky ads so the design is visible.
  const designPreview = /preview(Header|Footer)=/.test(search);
  const { data: settings = {} } = useSiteSettings();
  const { data: popupAll = [] } = useSlotAds("popup");
  const { data: stickyAll = [] } = useSlotAds("sticky_bottom");
  const popupAds = settings[slotOffKey("popup")] === "true" ? [] : popupAll;
  const stickyAds = settings[slotOffKey("sticky_bottom")] === "true" ? [] : stickyAll;
  const [popupOpen, setPopupOpen] = useState(false);
  const [stickyOpen, setStickyOpen] = useState(true);
  const hidden = pathname.startsWith("/admin") || pathname.startsWith("/auth");

  useEffect(() => {
    if (hidden || !popupAds.length) return;
    const last = Number(localStorage.getItem(POPUP_KEY) || 0);
    if (Date.now() - last < DAY) return;
    const t = window.setTimeout(() => setPopupOpen(true), 2500);
    return () => window.clearTimeout(t);
  }, [hidden, popupAds.length]);

  const closePopup = () => {
    localStorage.setItem(POPUP_KEY, String(Date.now()));
    setPopupOpen(false);
  };

  const [left, setLeft] = useState(5);
  useEffect(() => {
    if (!popupOpen) return;
    setLeft(5);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closePopup();
    window.addEventListener("keydown", onKey);
    // Auto-close after 5 seconds, with a visible countdown.
    const tick = window.setInterval(() => setLeft((s) => s - 1), 1000);
    const done = window.setTimeout(closePopup, 5000);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearInterval(tick);
      window.clearTimeout(done);
    };
  }, [popupOpen]);

  if (hidden || designPreview) return null;

  return (
    <>
      {popupOpen && popupAds[0] && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-foreground/60 p-4" role="dialog" aria-modal="true" aria-label="विज्ञापन" onClick={closePopup}>
          <div className="relative w-full max-w-[600px]" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={closePopup} aria-label="विज्ञापन बन्द गर्नुहोस्" className="absolute -right-2 -top-2 z-10 grid h-10 w-10 place-items-center rounded-full bg-card text-foreground shadow-hover">
              <X className="h-5 w-5" />
            </button>
            <span className="absolute left-2 top-2 z-10 rounded-full bg-foreground/70 px-2.5 py-1 text-xs font-semibold text-background">
              {Math.max(left, 0)} सेकेन्डमा बन्द हुन्छ
            </span>
            <HouseAd ad={popupAds[0]} slot="popup" variant="box" />
          </div>
        </div>
      )}
      {stickyOpen && stickyAds[0] && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-2 py-1.5 shadow-card backdrop-blur">
          <div className="relative mx-auto max-w-[728px]">
            <button type="button" onClick={() => setStickyOpen(false)} aria-label="ब्यानर बन्द गर्नुहोस्" className="absolute -top-4 right-0 z-10 grid h-8 w-8 place-items-center rounded-full border border-border bg-card text-foreground">
              <X className="h-4 w-4" />
            </button>
            <HouseAd ad={stickyAds[0]} slot="sticky_bottom" variant="wide" />
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingAds;
