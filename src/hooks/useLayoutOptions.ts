import { useSiteSettings } from "@/hooks/useSettings";
import { LAYOUT_OPTIONS_KEY, parseLayoutOptions } from "@/lib/siteLayouts";

/** Saved header/footer element switches. */
export function useLayoutOptions() {
  const { data: settings } = useSiteSettings();
  return parseLayoutOptions(settings?.[LAYOUT_OPTIONS_KEY]);
}
