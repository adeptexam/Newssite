import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { totalViews, type Category, type CategoryNode, type Post } from "@/lib/news";

const POST_FIELDS =
  "id,title,slug,excerpt,image_url,category_id,author_id,author_name,status,is_featured,is_breaking,total_views,is_sample,source_name,source_url,seo_keywords,audio_url,audio_status,video_url,published_at,scheduled_at,created_at,updated_at,categories(id,name,name_np,slug,color)";
/** Full story, including the body — only for single-article reads and full-text search. */
const POST_SELECT = `content,${POST_FIELDS}`;
/** Card fields only: lists never download story bodies. */
const LIST_SELECT = POST_FIELDS;

/** Every category row, parents and children alike. */
export function useAllCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async (): Promise<Category[]> => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Category[];
    },
    staleTime: 5 * 60 * 1000,
  });
}

/** Top-level categories only — used for the main navigation. */
export function useCategories() {
  const q = useAllCategories();
  const data = useMemo(() => (q.data ?? []).filter((c) => !c.parent_id), [q.data]);
  return { ...q, data };
}

/** Top-level categories with their subcategories attached. */
export function useCategoryTree() {
  const q = useAllCategories();
  const data = useMemo<CategoryNode[]>(() => {
    const all = q.data ?? [];
    return all
      .filter((c) => !c.parent_id)
      .map((parent) => ({
        ...parent,
        children: all
          .filter((c) => c.parent_id === parent.id)
          .sort((a, b) => a.sort_order - b.sort_order),
      }));
  }, [q.data]);
  return { ...q, data };
}

/** Maps any category id to its top-level ancestor id. */
export function useRootCategoryId() {
  const { data: all = [] } = useAllCategories();
  return useMemo(() => {
    const byId = new Map(all.map((c) => [c.id, c]));
    return (id?: string | null | undefined) => {
      if (!id) return null;
      const cat = byId.get(id);
      return cat?.parent_id ?? cat?.id ?? null;
    };
  }, [all]);
}

export function usePublishedPosts(limit = 60, withContent = false) {
  return useQuery({
    queryKey: ["posts", "published", limit, withContent],
    staleTime: 60 * 1000,
    queryFn: async (): Promise<Post[]> => {
      const { data, error } = await supabase
        .from("posts")
        .select((withContent ? POST_SELECT : LIST_SELECT) as typeof LIST_SELECT)
        .eq("status", "published")
        .order("published_at", { ascending: false, nullsFirst: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as unknown as Post[];
    },
  });
}

/** Trending = published in the last N days, ranked by total views (manual + real). */
export function useTrendingPosts(days = 15, limit = 10) {
  return useQuery({
    queryKey: ["posts", "trending", days, limit],
    queryFn: async (): Promise<Post[]> => {
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from("posts")
        .select(LIST_SELECT)
        .eq("status", "published")
        .gte("published_at", since)
        .order("total_views", { ascending: false })
        .limit(60);
      if (error) throw error;
      const rows = (data ?? []) as unknown as Post[];
      return rows
        .sort((a, b) => totalViews(b) - totalViews(a))
        .slice(0, limit);
    },
    staleTime: 60 * 1000,
  });
}

export function usePostsByCategory(slug?: string | undefined) {
  return useQuery({
    enabled: !!slug,
    queryKey: ["posts", "category", slug],
    queryFn: async (): Promise<Post[]> => {
      const { data: cat, error: catError } = await supabase
        .from("categories")
        .select("id,parent_id")
        .eq("slug", slug!)
        .maybeSingle();
      if (catError) throw catError;
      if (!cat) return [];

      // A parent category also shows everything filed under its subcategories.
      const { data: children } = await supabase
        .from("categories")
        .select("id")
        .eq("parent_id", cat.id);
      const ids = [cat.id, ...(children ?? []).map((c) => c.id)];

      const { data, error } = await supabase
        .from("posts")
        .select(LIST_SELECT)
        .eq("status", "published")
        .in("category_id", ids)
        .order("published_at", { ascending: false, nullsFirst: false });
      if (error) throw error;
      return (data ?? []) as unknown as Post[];
    },
  });
}

export function usePost(slug?: string | undefined) {
  return useQuery({
    enabled: !!slug,
    queryKey: ["post", slug],
    queryFn: async (): Promise<Post | null> => {
      const { data, error } = await supabase
        .from("posts")
        .select(POST_SELECT)
        .eq("slug", slug!)
        .eq("status", "published")
        .maybeSingle();
      if (error) throw error;
      return (data ?? null) as unknown as Post | null;
    },
  });
}

/** All posts including drafts — only readable by staff (RLS enforced). */
export function useAdminPosts() {
  return useQuery({
    queryKey: ["admin", "posts"],
    queryFn: async (): Promise<Post[]> => {
      const rows: Post[] = [];
      for (let offset = 0; ; offset += 1000) {
        const { data, error } = await supabase.from("posts").select(LIST_SELECT)
          .order("updated_at", { ascending: false }).order("id").range(offset, offset + 999);
        if (error) throw error;
        rows.push(...((data ?? []) as unknown as Post[]));
        if (!data || data.length < 1000) break;
      }
      return rows;
    },
  });
}
/** Published posts credited to one author profile. */
export function useAuthorPosts(authorId?: string | undefined) {
  return useQuery({
    queryKey: ["posts", "author", authorId],
    enabled: !!authorId,
    queryFn: async (): Promise<Post[]> => {
      const { data, error } = await supabase
        .from("posts")
        .select(LIST_SELECT)
        .eq("status", "published")
        .eq("author_id", authorId!)
        .order("published_at", { ascending: false, nullsFirst: false })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as unknown as Post[];
    },
  });
}
