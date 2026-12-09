import { n as supabase } from "./client-Bp921tmq.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAuthorName-CGHmnxQk.js
/** Live display name of a user's profile (like a WordPress author), so renames show everywhere. */
function useAuthorName(authorId) {
	return useQuery({
		queryKey: ["author-name", authorId],
		enabled: !!authorId,
		staleTime: 6e4,
		queryFn: async () => {
			if (!authorId) return null;
			const { data, error } = await supabase.rpc("author_profile", { _id: authorId });
			if (error) throw error;
			return data?.[0]?.username?.trim() || null;
		}
	}).data;
}
//#endregion
export { useAuthorName as t };
