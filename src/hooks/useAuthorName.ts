import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Live display name of a user's profile (like a WordPress author), so renames show everywhere. */
export function useAuthorName(authorId?: string | null | undefined) {
  return useQuery({
    queryKey: ["author-name", authorId],
    enabled: !!authorId,
    staleTime: 60_000,
    queryFn: async () => {
      if (!authorId) return null;
      const { data, error } = await supabase.rpc("author_profile", { _id: authorId });
      if (error) throw error;
      return data?.[0]?.username?.trim() || null;
    },
  }).data;
}
