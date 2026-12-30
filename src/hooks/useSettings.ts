import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { parseMenuCatalogue } from "@/lib/menuCatalogue";
import { isSafeMenuUrl } from "@/lib/menus";

export type SettingsMap = Record<string, string>;

/** Site-wide settings (AdSense IDs, estimated rates). Public read. */
export const siteSettingsOptions = () =>
  queryOptions({
    queryKey: ["site-settings"],
    queryFn: async (): Promise<SettingsMap> => {
      const { data, error } = await supabase.from("site_settings").select("key,value");
      if (error) throw error;
      return Object.fromEntries((data ?? []).map((r) => [r.key, r.value ?? ""]));
    },
    staleTime: 5 * 60 * 1000,
  });
export const useSiteSettings = () => useQuery(siteSettingsOptions());

export function useSaveSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: SettingsMap) => {
      if(values["site_menus"]){const catalogue=parseMenuCatalogue(values["site_menus"]);for(const menu of catalogue.menus)for(const item of menu.items){for(const link of [item,...item.children])if(!link.label.trim()||!isSafeMenuUrl(link.url))throw new Error("Every menu link needs a label and a safe site path or http(s) address.");}}
      const rows = Object.entries(values).map(([key, value]) => ({ key, value }));
      const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["site-settings"] }),
  });
}

/** AdSense unit id key for one placement. */
export const adsenseSlotKey = (slot: string) => `adsense_unit_${slot}`;
