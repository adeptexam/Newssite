import { useEffect, useRef, useState } from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FOOTER_LAYOUTS, HEADER_LAYOUTS } from "@/lib/siteLayouts";
import { PREVIEW_MENUS_STORAGE } from "@/lib/menus";
import { PREVIEW_OPTIONS_STORAGE } from "@/lib/siteLayouts";

/** Live preview of the real homepage with an unsaved header/footer design, like the homepage section preview. */
export default function SiteLayoutPreview({ header, footer, focus, menus, options, onClose, onApply }: {
  header: string; footer: string; menus?: string | undefined; options?: string | undefined; focus: "header" | "footer" | null; onClose: () => void; onApply?: (() => void) | undefined;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  // Footer previews scroll the page to the footer once it has rendered (same-site frame).
  const onLoad = () => {
    if (focus !== "footer") return;
    let tries = 0;
    const id = window.setInterval(() => {
      const doc = frame.current?.contentDocument;
      const el = doc?.getElementById("site-footer");
      if (el) { el.scrollIntoView({ block: "end" }); }
      if (++tries > 12) window.clearInterval(id);
    }, 500);
  };
  // Hand the unsaved menus to the preview frame before it loads, so edits show without saving.
  useEffect(() => { if (focus === null) return;
    try { if (menus) window.sessionStorage.setItem(PREVIEW_MENUS_STORAGE, menus); else window.sessionStorage.removeItem(PREVIEW_MENUS_STORAGE); } catch { /* storage unavailable */ }
    try { if (options) window.sessionStorage.setItem(PREVIEW_OPTIONS_STORAGE, options); else window.sessionStorage.removeItem(PREVIEW_OPTIONS_STORAGE); } catch { /* storage unavailable */ }
    return () => { window.sessionStorage.removeItem(PREVIEW_MENUS_STORAGE); window.sessionStorage.removeItem(PREVIEW_OPTIONS_STORAGE); };
  }, [focus, menus, options]);
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const src = `/?previewHeader=${encodeURIComponent(header)}&previewFooter=${encodeURIComponent(footer)}`;
  const name = focus === "footer" ? FOOTER_LAYOUTS.find((l) => l.id === footer)?.label : HEADER_LAYOUTS.find((l) => l.id === header)?.label;
  return (
    <Dialog open={focus !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex h-[92vh] max-w-[min(96vw,1400px)] flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
          <div>
            <DialogTitle>Preview: {name}</DialogTitle>
            <DialogDescription>Real homepage with this design. Menus include your unsaved edits.</DialogDescription>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-secondary p-1">
              <Button size="sm" variant={device === "desktop" ? "default" : "ghost"} onClick={() => setDevice("desktop")}><Monitor className="h-4 w-4" /> Desktop</Button>
              <Button size="sm" variant={device === "tablet" ? "default" : "ghost"} onClick={() => setDevice("tablet")}><Tablet className="h-4 w-4" /> Tablet</Button>
              <Button size="sm" variant={device === "mobile" ? "default" : "ghost"} onClick={() => setDevice("mobile")}><Smartphone className="h-4 w-4" /> Mobile</Button>
            </div>
            {onApply && <Button size="sm" onClick={onApply}>Use this design</Button>}
          </div>
        </div>
        <div className="flex min-h-0 flex-1 justify-center overflow-hidden rounded-lg border border-border bg-muted">
          <iframe ref={frame} onLoad={onLoad} key={src + device} title="Header and footer preview" src={src}
            className={`h-full border-0 bg-background ${device === "mobile" ? "w-[390px] max-w-full" : device === "tablet" ? "w-[768px] max-w-full" : "w-full"}`} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
