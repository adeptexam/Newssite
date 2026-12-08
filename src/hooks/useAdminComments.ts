import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type CommentStatus = "pending" | "approved" | "rejected" | "trash";

export interface AdminComment {
  id: string;
  post_id: string;
  parent_id: string | null;
  author_name: string;
  body: string;
  status: CommentStatus;
  is_approved: boolean;
  is_staff_reply: boolean;
  moderated_at: string | null;
  created_at: string;
  posts?: { title: string; slug: string } | null | undefined;
}

const SELECT =
  "id,post_id,parent_id,author_name,body,status,is_approved,is_staff_reply,moderated_at,created_at,posts(title,slug)";

/** Staff: every comment, newest first. */
export function useAdminComments() {
  return useQuery({
    queryKey: ["admin", "comments"],
    queryFn: async (): Promise<AdminComment[]> => {
      const { data, error } = await supabase
        .from("post_comments")
        .select(SELECT)
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return (data ?? []) as unknown as AdminComment[];
    },
  });
}

/** Staff: everything that has already been acted on, newest decision first. */
export function useCommentHistory() {
  return useQuery({
    queryKey: ["admin", "comments", "history"],
    queryFn: async (): Promise<AdminComment[]> => {
      const { data, error } = await supabase
        .from("post_comments")
        .select(SELECT)
        .not("moderated_at", "is", null)
        .order("moderated_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return (data ?? []) as unknown as AdminComment[];
    },
  });
}

function invalidate(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ["admin", "comments"] });
  qc.invalidateQueries({ queryKey: ["comments"] });
}

export function useModerateComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: CommentStatus }) => {
      const { error } = await supabase.from("post_comments").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => invalidate(qc),
  });
}

export function useRemoveComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("post_comments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => invalidate(qc),
  });
}

/** Staff reply to a reader comment — published straight away. */
export function useReplyToComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      postId: string;
      parentId: string;
      body: string;
      authorName: string;
      userId: string;
    }) => {
      const { error } = await supabase.from("post_comments").insert({
        post_id: input.postId,
        parent_id: input.parentId,
        user_id: input.userId,
        author_name: input.authorName,
        body: input.body,
      });
      if (error) throw error;
    },
    onSuccess: () => invalidate(qc),
  });
}
