import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface PostComment {
  id: string;
  post_id: string;
  parent_id: string | null;
  user_id: string | null;
  author_name: string;
  body: string;
  is_staff_reply: boolean;
  created_at: string;
}

export function useComments(postId?: string | undefined) {
  return useQuery({
    enabled: !!postId,
    queryKey: ["comments", postId],
    queryFn: async (): Promise<PostComment[]> => {
      const { data, error } = await supabase
        .from("post_comments")
        .select("id,post_id,parent_id,user_id,author_name,body,is_staff_reply,created_at")
        .eq("post_id", postId!)
        .eq("is_approved", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as PostComment[];
    },
  });
}

export function useAddComment(postId?: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      body: string;
      authorName: string;
      userId: string;
      parentId?: string | null | undefined;
    }) => {
      const { error } = await supabase.from("post_comments").insert({
        post_id: postId!,
        parent_id: input.parentId ?? null,
        user_id: input.userId,
        author_name: input.authorName,
        body: input.body,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["comments", postId] }),
  });
}

export function useDeleteComment(postId?: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("post_comments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["comments", postId] }),
  });
}

export function usePostLikes(postId?: string | undefined) {
  return useQuery({
    enabled: !!postId,
    queryKey: ["likes", postId],
    queryFn: async (): Promise<number> => {
      const { data, error } = await supabase
        .from("post_reactions")
        .select("likes")
        .eq("post_id", postId!)
        .maybeSingle();
      if (error) throw error;
      return data?.likes ?? 0;
    },
  });
}

export function useLikePost(postId?: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("like_post", { _post_id: postId! });
      if (error) throw error;
      return data as number;
    },
    onSuccess: (likes) => qc.setQueryData(["likes", postId], likes),
  });
}
