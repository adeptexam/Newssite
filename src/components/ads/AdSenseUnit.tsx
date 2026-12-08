import { useEffect, useRef } from "react";
import { logAdEvent } from "@/hooks/useAdStats";

interface Props {
  client: string;
  unit: string;
  slot: string;
  variant?: "wide" | "box" | undefined;
}

let scriptLoaded = false;

function loadAdSense(client: string) {
  if (scriptLoaded || typeof document === "undefined") return;
  scriptLoaded = true;
  const s = document.createElement("script");
  s.async = true;
  s.crossOrigin = "anonymous";
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
  document.head.appendChild(s);
}

/** Google AdSense unit used when the newsroom has not placed its own banner. */
const AdSenseUnit = ({ client, unit, slot, variant = "wide" }: Props) => {
  const ref = useRef<HTMLModElement>(null);

  useEffect(() => {
    loadAdSense(client);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
    } catch {
      /* AdSense not reachable (blocked / offline) */
    }
    logAdEvent(slot, "impression", null, "adsense");
  }, [client, unit, slot]);

  return (
    <aside
      aria-label="विज्ञापन"
      className="w-full overflow-hidden rounded-xl border border-border bg-card"
      onClick={() => logAdEvent(slot, "click", null, "adsense")}
    >
      <span className="block px-3 pt-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        विज्ञापन
      </span>
      <div className="p-2 pt-1">
        <ins
          ref={ref}
          className="adsbygoogle block w-full"
          style={{ display: "block", minHeight: variant === "box" ? 250 : 90 }}
          data-ad-client={client}
          data-ad-slot={unit}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
};

export default AdSenseUnit;
