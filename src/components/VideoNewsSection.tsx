import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { Play, Clock, ChevronRight, VideoOff } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import StoryVideo from "@/components/StoryVideo";
import { FALLBACK_IMAGE, timeAgoNp as timeAgo } from "@/lib/news";

type VideoPost = {
  id: string; title: string; slug: string; image_url: string | null; video_url: string | null;
  published_at: string | null; categories: { name_np: string } | null;
};

/** Latest published stories with their own attached video. */
const useVideoPosts = () =>
  useQuery({
    queryKey: ["posts", "videos"],
    queryFn: async (): Promise<VideoPost[]> => {
      const { data, error } = await supabase.from("posts")
        .select("id,title,slug,image_url,video_url,published_at,categories(name_np)")
        .eq("status", "published").not("video_url", "is", null).neq("video_url", "")
        .order("published_at", { ascending: false }).limit(4);
      if (error) throw error;
      return (data ?? []) as unknown as VideoPost[];
    },
    staleTime: 60_000,
  });

const VideoNewsSection = () => {
  const { data: videos = [], isLoading } = useVideoPosts();
  const [active, setActive] = useState<VideoPost | null>(null);
  const [featured, ...side] = videos;
  const ago = (v: VideoPost) => (v.published_at ? timeAgo(v.published_at) : "");

  return (
    <section className="py-8 bg-foreground text-background">
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-background flex items-center gap-3">
            <span className="w-1.5 h-8 bg-accent rounded-full"></span>
            भिडियो समाचार
          </h2>
        </div>

        {isLoading && <div className="aspect-[21/9] animate-pulse rounded-xl bg-background/10" />}
        {!isLoading && !featured && (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-background/15 p-10 text-center" role="status">
            <VideoOff className="h-9 w-9 text-background/70" />
            <p className="font-bold">भिडियो उपलब्ध छैन</p>
            <p className="text-sm text-background/60">नयाँ भिडियो समाचार छिट्टै थपिनेछ।</p>
          </div>
        )}

        {featured && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className={side.length ? "lg:col-span-7" : "lg:col-span-12"}>
              <button type="button" onClick={() => setActive(featured)} aria-label={`भिडियो हेर्नुहोस्: ${featured.title}`} className="video-card block w-full text-left relative overflow-hidden rounded-xl group">
                <img loading="lazy" decoding="async" src={featured.image_url || FALLBACK_IMAGE} alt={featured.title} className="w-full h-full object-cover aspect-video group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent z-10" />
                <div className="video-play-btn"><span><Play className="w-7 h-7 text-white fill-white ml-1" /></span></div>
                {featured.categories?.name_np && <span className="absolute top-3 left-3 bg-accent text-accent-foreground text-xs font-bold px-2.5 py-1 rounded-sm z-20">{featured.categories.name_np}</span>}
                <div className="absolute bottom-0 left-0 right-0 p-5 z-20">
                  <h3 className="text-white text-xl font-bold line-clamp-2 mb-3">{featured.title}</h3>
                  <span className="flex items-center gap-1 text-white/70 text-sm"><Clock className="w-4 h-4" />{ago(featured)}</span>
                </div>
              </button>
            </div>
            {!!side.length && (
              <div className="lg:col-span-5 space-y-4">
                {side.map((v) => (
                  <button type="button" key={v.id} onClick={() => setActive(v)} aria-label={`भिडियो हेर्नुहोस्: ${v.title}`} className="flex w-full gap-4 text-left group">
                    <div className="relative w-40 h-24 flex-shrink-0 rounded-lg overflow-hidden">
                      <img loading="lazy" decoding="async" src={v.image_url || FALLBACK_IMAGE} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <span className="w-10 h-10 rounded-full bg-accent/90 flex items-center justify-center"><Play className="w-4 h-4 text-white fill-white ml-0.5" /></span>
                      </div>
                    </div>
                    <div className="flex-1 py-1">
                      <span className="text-background/70 text-xs font-bold">{v.categories?.name_np}</span>
                      <h4 className="text-background text-sm font-semibold line-clamp-2 mt-1 group-hover:text-accent transition-colors">{v.title}</h4>
                      <span className="flex items-center gap-1 text-background/50 text-xs mt-2"><Clock className="w-3 h-3" />{ago(v)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-4xl gap-0 overflow-hidden border-0 bg-foreground p-0 text-background">
          {active && (
            <>
              <StoryVideo url={active.video_url} poster={active.image_url} title={active.title} autoPlay />
              <div className="p-4 sm:p-5">
                <DialogTitle className="text-lg font-bold leading-snug text-background sm:text-xl">{active.title}</DialogTitle>
                <DialogDescription className="mt-1.5 text-sm text-background/70">
                  {active.categories?.name_np} · {ago(active)} · <Link to={`/post/${active.slug}`} className="underline hover:text-accent" onClick={() => setActive(null)}>पूरा समाचार पढ्नुहोस्</Link>
                </DialogDescription>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default VideoNewsSection;
