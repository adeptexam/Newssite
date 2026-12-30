import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface HomepageSection {
  id: string;
  title: string | null;
  category_id: string;
  layout_type: string;
  post_limit: number;
  sort_order: number;
  is_active: boolean;
}

export const homepageSectionsOptions = () => queryOptions({
    queryKey: ["homepage-sections"],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<HomepageSection[]> => {
      const { data, error } = await supabase.from("homepage_sections").select("*").order("sort_order");
      if (error) throw error;
      return (data ?? []) as HomepageSection[];
    },
  });
export function useHomepageSections() {
  return useQuery(homepageSectionsOptions());
}

/** Applies the newsroom's section choices; with none configured, keeps the default order. */
export function orderGroups<T extends { cat: { id: string } }>(groups: T[], sections: HomepageSection[]) {
  if (!sections.length) return groups.map((g, i) => ({ ...g, title: undefined as string | undefined, layout: i === 1 ? "mixed" : "grid", limit: 8 }));
  return sections
    .filter((s) => s.is_active)
    .map((s) => {
      const g = groups.find((x) => x.cat.id === s.category_id);
      return g ? { ...g, title: s.title ?? undefined, layout: s.layout_type, limit: s.post_limit } : null;
    })
    .filter(Boolean) as (T & { title?: string | undefined; layout: string; limit: number })[];
}
