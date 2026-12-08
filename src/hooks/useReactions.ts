import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const FEELINGS = [
  { key: "happy", label: "खुसी", emoji: "😀", tone: "bg-[hsl(48_96%_60%)]" },
  { key: "sad", label: "दुःखी", emoji: "😢", tone: "bg-[hsl(48_96%_60%)]" },
  { key: "surprised", label: "अचम्मित", emoji: "😮", tone: "bg-[hsl(48_96%_60%)]" },
  { key: "excited", label: "उत्साहित", emoji: "😆", tone: "bg-[hsl(48_96%_60%)]" },
  { key: "angry", label: "आक्रोशित", emoji: "😡", tone: "bg-[hsl(0_75%_62%)]" },
] as const;

export type FeelingKey = (typeof FEELINGS)[number]["key"];

export function usePostFeelings(postId?: string | undefined) {
  return useQuery({
    enabled: !!postId,
    queryKey: ["feelings", postId],
    queryFn: async (): Promise<Record<string, number>> => {
      const { data, error } = await supabase
        .from("post_feelings")
        .select("feeling,count")
        .eq("post_id", postId!);
      if (error) throw error;
      const map: Record<string, number> = {};
      (data ?? []).forEach((r) => {
        map[r.feeling] = r.count;
      });
      return map;
    },
  });
}

export function useReactToPost(postId?: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (feeling: FeelingKey) => {
      const { error } = await supabase.rpc("react_to_post", {
        _post_id: postId!,
        _feeling: feeling,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["feelings", postId] }),
  });
}
