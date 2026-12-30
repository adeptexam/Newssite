import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** One editable page (About, Contact…), shared by the route loader and the page itself. */
export const sitePageOptions = (slug: string) => queryOptions({
  queryKey: ["site-page", slug],
  staleTime: 5 * 60_000,
  queryFn: async () => {
    const { data, error } = await supabase
      .from("site_pages")
      .select("title,content,seo_description,updated_at,featured_image")
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw error;
    return data;
  },
});
