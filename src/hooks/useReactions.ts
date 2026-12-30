import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { guestReaction } from "@/lib/guest-reactions.functions";

export const FEELINGS = [
  { key: "happy", label: "खुसी", emoji: "😀", tone: "bg-[hsl(48_96%_60%)]" },
  { key: "sad", label: "दुःखी", emoji: "😢", tone: "bg-[hsl(48_96%_60%)]" },
  { key: "surprised", label: "अचम्मित", emoji: "😮", tone: "bg-[hsl(48_96%_60%)]" },
  { key: "excited", label: "उत्साहित", emoji: "😆", tone: "bg-[hsl(48_96%_60%)]" },
  { key: "angry", label: "आक्रोशित", emoji: "😡", tone: "bg-[hsl(0_75%_62%)]" },
] as const;

export type FeelingKey = (typeof FEELINGS)[number]["key"];

export function isFeeling(value: unknown): value is FeelingKey {
  return FEELINGS.some((feeling) => feeling.key === value);
}

export function useMyPostFeeling(postId: string, userId?: string) {
  return useQuery({
    queryKey: ["my-feeling", postId, userId ?? null],
    queryFn: async () => {
      if (!userId) {
        const result = await guestReaction({ data: { postId } });
        return isFeeling(result.feeling) ? result.feeling : null;
      }
      const { data, error } = await supabase.from("reader_feelings")
        .select("feeling").eq("post_id", postId).eq("user_id", userId).maybeSingle();
      if (error) throw error;
      return isFeeling(data?.feeling) ? data.feeling : null;
    },
  });
}

export function usePostFeelings(postId?: string | undefined) {
  return useQuery({
    enabled: !!postId,
    queryKey: ["feelings", postId],
    queryFn: async (): Promise<Record<string, number>> => {
      if (!postId) return {};
      const { data, error } = await supabase
        .from("post_feelings")
        .select("feeling,count")
        .eq("post_id", postId);
      if (error) throw error;
      const map: Record<string, number> = {};
      (data ?? []).forEach((r) => {
        map[r.feeling] = r.count;
      });
      return map;
    },
  });
}

export function useReactToPost(postId?: string | undefined, userId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (feeling: FeelingKey) => {
      if (!postId) throw new Error("Story required");
      if (!userId) {
        await guestReaction({ data: { postId, feeling } });
        return;
      }
      const { error } = await supabase.rpc("react_to_post", {
        _post_id: postId,
        _feeling: feeling,
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["feelings", postId] }),
        qc.invalidateQueries({ queryKey: ["my-feeling", postId] }),
      ]);
    },
  });
}
