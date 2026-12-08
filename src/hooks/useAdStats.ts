import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type AdEventKind = "impression" | "click";

export function deviceKind(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  return w < 768 ? "mobile" : w < 1024 ? "tablet" : "desktop";
}

/** Fire-and-forget performance ping for an ad placement. */
export function logAdEvent(
  slot: string,
  kind: AdEventKind,
  adId: string | null,
  source: "house" | "adsense" = "house",
) {
  void supabase.rpc("log_ad_event", {
    // The database function accepts null for house placements without a saved ad.
    _ad_id: adId as string,
    _slot: slot,
    _kind: kind,
    _source: source,
    _device: deviceKind(),
  }).then(() => undefined); // the request only fires once it is awaited/then'd
}

export interface AdEventRow {
  slot: string;
  kind: string;
  source: string;
  created_at: string;
  ad_id: string | null;
}

export interface SlotStat {
  slot: string;
  impressions: number;
  clicks: number;
}

/** Staff: raw ad events for the last N days. */
export function useAdEvents(days = 30) {
  return useQuery({
    queryKey: ["ad-events", days],
    queryFn: async (): Promise<AdEventRow[]> => {
      const since = new Date(Date.now() - days * 86400000).toISOString();
      const { data, error } = await supabase
        .from("ad_events")
        .select("slot,kind,source,created_at,ad_id")
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(20000);
      if (error) throw error;
      return (data ?? []) as AdEventRow[];
    },
    staleTime: 60 * 1000,
  });
}

export function summarize(rows: AdEventRow[]) {
  const bySlot = new Map<string, SlotStat>();
  let impressions = 0;
  let clicks = 0;
  for (const r of rows) {
    const row = bySlot.get(r.slot) ?? { slot: r.slot, impressions: 0, clicks: 0 };
    if (r.kind === "click") {
      row.clicks += 1;
      clicks += 1;
    } else {
      row.impressions += 1;
      impressions += 1;
    }
    bySlot.set(r.slot, row);
  }
  return {
    impressions,
    clicks,
    bySlot: [...bySlot.values()].sort((a, b) => b.impressions - a.impressions),
  };
}

/** Estimated revenue from own counts: CPM on views + CPC on clicks. */
export function estimateRevenue(impressions: number, clicks: number, cpm: number, cpc: number) {
  return (impressions / 1000) * cpm + clicks * cpc;
}

/** Daily impression/click series for a simple chart. */
export function dailySeries(rows: AdEventRow[], days = 14) {
  const out: { day: string; impressions: number; clicks: number }[] = [];
  const map = new Map<string, { impressions: number; clicks: number }>();
  for (const r of rows) {
    const key = r.created_at.slice(0, 10);
    const v = map.get(key) ?? { impressions: 0, clicks: 0 };
    if (r.kind === "click") v.clicks += 1;
    else v.impressions += 1;
    map.set(key, v);
  }
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    out.push({ day: d, ...(map.get(d) ?? { impressions: 0, clicks: 0 }) });
  }
  return out;
}
