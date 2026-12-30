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
  likes_count: number;
  dislikes_count: number;
}

export function useComments(postId?: string | undefined) {
  return useQuery({
    enabled: !!postId,
    queryKey: ["comments", postId],
    queryFn: async (): Promise<PostComment[]> => {
      const { data, error } = await supabase
        .from("post_comments")
        .select("id,post_id,parent_id,user_id,author_name,body,is_staff_reply,created_at,likes_count,dislikes_count")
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
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["comments", postId] }); qc.invalidateQueries({ queryKey: ["comment-count", postId] }); },
  });
}

export function useDeleteComment(postId?: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("post_comments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["comments", postId] }); qc.invalidateQueries({ queryKey: ["comment-count", postId] }); },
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

/** The signed-in reader's own votes on this story's comments (comment id -> 1 | -1). */
export function useMyCommentVotes(userId?: string | undefined, ids: string[] = []) {
  return useQuery({
    enabled: !!userId && ids.length > 0,
    queryKey: ["comment-votes", userId, ids.join(",")],
    queryFn: async () => {
      const { data, error } = await supabase.from("comment_votes").select("comment_id,vote").in("comment_id", ids);
      if (error) throw error;
      return new Map((data ?? []).map((v) => [v.comment_id, v.vote as number]));
    },
  });
}

export function useVoteComment(postId?: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; vote: number }) => {
      const { error } = await supabase.rpc("vote_comment", { _comment_id: input.id, _vote: input.vote });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["comments", postId] });
      qc.invalidateQueries({ queryKey: ["comment-votes"] });
    },
  });
}

export function useCommenterHistory(userId?: string | null | undefined) {
  return useQuery({
    enabled: !!userId,
    queryKey: ["commenter-history", userId],
    queryFn: async () => {
      const [h, p] = await Promise.all([
        supabase.rpc("commenter_history", { _user_id: userId! }),
        supabase.rpc("author_profile", { _id: userId! }),
      ]);
      if (h.error) throw h.error;
      return { comments: h.data ?? [], profile: p.data?.[0] ?? null };
    },
  });
}
