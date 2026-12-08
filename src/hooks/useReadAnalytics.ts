import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchNews } from "@/lib/fetch-news.functions";
import { invokeServerFn } from "@/lib/invokeServerFn";
import { supabase } from "@/integrations/supabase/client";
import { daysSince, type DateRange } from "@/lib/analyticsRange";

export interface ReadStat {
  post_id: string;
  title: string;
  slug: string;
  category_np: string | null;
  published_at: string | null;
  readers: number;
  avg_seconds: number;
  total_seconds: number;
  avg_scroll: number;
  depth_25: number;
  depth_50: number;
  depth_75: number;
  depth_100: number;
  reached_comments: number;
  reached_related: number;
  reached_end: number;
}

/** Aggregated reader analytics for the admin dashboard (staff only). */
export function useReadStats(range: DateRange) {
  return useQuery({
    queryKey: ["admin", "read-stats", range.from, range.to],
    queryFn: async (): Promise<ReadStat[]> => {
      const { data, error } = await supabase.rpc("post_read_stats", {
        _days: daysSince(range),
        _from: new Date(range.from).toISOString(),
        _to: new Date(range.to).toISOString(),
      });
      if (error) throw error;
      return (data ?? []).map((r: Record<string, unknown>) => ({
        ...r,
        readers: Number(r["readers"] ?? 0),
        avg_seconds: Number(r["avg_seconds"] ?? 0),
        total_seconds: Number(r["total_seconds"] ?? 0),
        avg_scroll: Number(r["avg_scroll"] ?? 0),
        depth_25: Number(r["depth_25"] ?? 0),
        depth_50: Number(r["depth_50"] ?? 0),
        depth_75: Number(r["depth_75"] ?? 0),
        depth_100: Number(r["depth_100"] ?? 0),
        reached_comments: Number(r["reached_comments"] ?? 0),
        reached_related: Number(r["reached_related"] ?? 0),
        reached_end: Number(r["reached_end"] ?? 0),
      })) as ReadStat[];
    },
  });
}

export interface NewsSource {
  id: string;
  name: string;
  feed_url: string;
  is_active: boolean;
  last_fetched_at: string | null;
  last_status: string | null;
}

export function useNewsSources() {
  return useQuery({
    queryKey: ["admin", "news-sources"],
    queryFn: async (): Promise<NewsSource[]> => {
      const { data, error } = await supabase
        .from("news_sources")
        .select("id,name,feed_url,is_active,last_fetched_at,last_status")
        .order("name");
      if (error) throw error;
      return (data ?? []) as NewsSource[];
    },
  });
}

/** Pull the feeds now instead of waiting for the scheduled refresh. */
export function useRefreshFeed() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await invokeServerFn(fetchNews, {});
      if (error) throw error;
      return data as { inserted: number };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "news-sources"] });
      qc.invalidateQueries({ queryKey: ["admin", "posts"] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}
