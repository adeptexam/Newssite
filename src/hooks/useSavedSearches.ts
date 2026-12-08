import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { usePublishedPosts } from "@/hooks/useNews";
import { matchPost } from "@/lib/searchFilter";

export interface SavedSearch {
  id: string;
  name: string;
  params: string;
  alerts_enabled: boolean;
  last_seen_at: string;
  created_at: string;
}

const KEY = ["saved-searches"];

export function useSavedSearches() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: posts = [] } = usePublishedPosts(300);

  const list = useQuery({
    queryKey: [...KEY, user?.id],
    enabled: !!user,
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("saved_searches")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as SavedSearch[];
    },
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: KEY });

  const save = useMutation({
    mutationFn: async ({ name, params }: { name: string; params: string }) => {
      const { error } = await supabase.from("saved_searches").insert({ user_id: user!.id, name, params });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: async ({ id, ...patch }: Partial<SavedSearch> & { id: string }) => {
      const { error } = await supabase.from("saved_searches").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("saved_searches").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const withAlerts = useMemo(
    () =>
      (list.data ?? []).map((s) => {
        const p = new URLSearchParams(s.params);
        const since = new Date(s.last_seen_at).getTime();
        const fresh = s.alerts_enabled
          ? posts.filter((post) => new Date(post.published_at ?? post.created_at).getTime() > since && matchPost(post, p))
          : [];
        return { ...s, fresh };
      }),
    [list.data, posts],
  );

  const totalNew = withAlerts.reduce((n, s) => n + s.fresh.length, 0);
  const markSeen = (id: string) => update.mutate({ id, last_seen_at: new Date().toISOString() });

  return { user, searches: withAlerts, totalNew, save, update, remove, markSeen, isLoading: list.isLoading };
}
