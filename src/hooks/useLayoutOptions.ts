import { useEffect, useState } from "react";
import { useSiteSettings } from "@/hooks/useSettings";
import { LAYOUT_OPTIONS_KEY, PREVIEW_OPTIONS_STORAGE, parseLayoutOptions } from "@/lib/siteLayouts";

/** Saved header/footer element switches; inside a design preview, unsaved switches win. */
export function useLayoutOptions(search: string) {
  const { data: settings } = useSiteSettings();
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(search.replace(/^\?+/, ""));
    if (!q.get("previewHeader") && !q.get("previewFooter")) { setPreview(null); return; }
    try { setPreview(window.sessionStorage.getItem(PREVIEW_OPTIONS_STORAGE)); } catch { setPreview(null); }
  }, [search]);
  return parseLayoutOptions(preview ?? settings?.[LAYOUT_OPTIONS_KEY]);
}
