import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** A slide shows a photo, or plays a video (uploaded file or YouTube link) with the photo as its poster. */
export interface StorySlide { image: string; video?: string | undefined; caption?: string | undefined; link?: string | undefined }
export const slideHasMedia = (s: StorySlide) => !!(s.image || s.video);
export interface WebStory {
  id: string;
  title: string;
  category: string | null;
  cover_image: string | null;
  slides: StorySlide[];
  status: string;
  sort_order: number;
  created_at: string;
}

/** Web stories; public readers only receive published ones (enforced by row policies). */
export function useWebStories(all = false) {
  return useQuery({
    queryKey: ["web-stories", all],
    staleTime: 60_000,
    queryFn: async () => {
      let q = supabase.from("web_stories").select("*").order("sort_order").order("created_at", { ascending: false });
      if (!all) q = q.eq("status", "published");
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []).map((s) => ({ ...s, slides: Array.isArray(s.slides) ? (s.slides as unknown as StorySlide[]) : [] })) as WebStory[];
    },
  });
}
