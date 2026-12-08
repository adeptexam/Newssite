import { n as supabase } from "./client-BqXUOM6H.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAdminComments-C-GAIjoQ.js
var SELECT = "id,post_id,parent_id,author_name,body,status,is_approved,is_staff_reply,moderated_at,created_at,posts(title,slug)";
/** Staff: every comment, newest first. */
function useAdminComments() {
	return useQuery({
		queryKey: ["admin", "comments"],
		queryFn: async () => {
			const { data, error } = await supabase.from("post_comments").select(SELECT).order("created_at", { ascending: false }).limit(500);
			if (error) throw error;
			return data ?? [];
		}
	});
}
/** Staff: everything that has already been acted on, newest decision first. */
function useCommentHistory() {
	return useQuery({
		queryKey: [
			"admin",
			"comments",
			"history"
		],
		queryFn: async () => {
			const { data, error } = await supabase.from("post_comments").select(SELECT).not("moderated_at", "is", null).order("moderated_at", { ascending: false }).limit(500);
			if (error) throw error;
			return data ?? [];
		}
	});
}
function invalidate(qc) {
	qc.invalidateQueries({ queryKey: ["admin", "comments"] });
	qc.invalidateQueries({ queryKey: ["comments"] });
}
function useModerateComment() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ id, status }) => {
			const { error } = await supabase.from("post_comments").update({ status }).eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => invalidate(qc)
	});
}
function useRemoveComment() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (id) => {
			const { error } = await supabase.from("post_comments").delete().eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => invalidate(qc)
	});
}
/** Staff reply to a reader comment — published straight away. */
function useReplyToComment() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			const { error } = await supabase.from("post_comments").insert({
				post_id: input.postId,
				parent_id: input.parentId,
				user_id: input.userId,
				author_name: input.authorName,
				body: input.body
			});
			if (error) throw error;
		},
		onSuccess: () => invalidate(qc)
	});
}
//#endregion
export { useReplyToComment as a, useRemoveComment as i, useCommentHistory as n, useModerateComment as r, useAdminComments as t };
