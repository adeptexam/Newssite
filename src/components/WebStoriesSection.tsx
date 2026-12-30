import { useEffect, useRef, useState } from "react";
import { youtubeId } from "@/lib/editorBlocks";
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useWebStories, type WebStory } from "@/hooks/useWebStories";

const SLIDE_MS = 5000;

/** Full-screen tap-through player; shared by the homepage row and the newsroom preview. */
export function WebStoryViewer({ stories, open, setOpen }: { stories: Pick<WebStory, "title" | "category" | "cover_image" | "slides">[]; open: number | null; setOpen: (i: number | null) => void }) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);

  // Opening the player (not moving between stories) always starts at the first slide.
  const [wasOpen, setWasOpen] = useState(false);
  if ((open !== null) !== wasOpen) {
    setWasOpen(open !== null);
    if (open !== null) { setSlide(0); setPaused(false); }
  }

  const videoRef = useRef<HTMLVideoElement>(null);
  const activeSlide = open === null ? null : stories[open]?.slides[slide];
  const ytSlide = activeSlide?.video ? youtubeId(activeSlide.video) : null;
  const fileVideo = !!activeSlide?.video && !ytSlide;
  useEffect(() => { const v = videoRef.current; if (!v) return; if (paused) v.pause(); else void v.play().catch(() => {}); }, [paused, slide, open]);

  // Auto-advance like Instagram stories; video slides advance when the video ends; YouTube waits for a tap.
  useEffect(() => {
    if (open === null || paused || activeSlide?.video) return;
    setTick(0);
    const start = Date.now();
    const id = window.setInterval(() => {
      const p = (Date.now() - start) / SLIDE_MS;
      if (p >= 1) { window.clearInterval(id); go(1); }
      else setTick(p);
    }, 60);
    return () => window.clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, slide, paused, stories.length]);

  const go = (d: number) => {
    if (open === null) return;
    const count = stories[open]?.slides.length || 1;
    const ns = slide + d;
    if (ns >= 0 && ns < count) return setSlide(ns);
    const no = open + d;
    if (no < 0) return setSlide(0);
    if (no >= stories.length) { setOpen(null); return; }
    setOpen(no); setSlide(d > 0 ? 0 : Math.max(0, (stories[no]?.slides.length || 1) - 1));
  };
  const cur = open === null ? null : stories[open];
  const curSlide = cur ? cur.slides[slide] ?? { image: cur.cover_image ?? "" } : null;

  return (
    <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="h-[100dvh] max-w-none gap-0 overflow-hidden rounded-none border-0 bg-foreground p-0 sm:h-[86vh] sm:max-w-[420px] sm:rounded-xl text-background [&>button:last-child]:z-30">
          {cur && open !== null && (
            <div className="relative h-full w-full">
              {fileVideo ? (
                <video ref={videoRef} key={curSlide?.video} src={curSlide?.video} poster={curSlide?.image || undefined} autoPlay playsInline
                  onTimeUpdate={(e) => { const v = e.currentTarget; if (v.duration) setTick(v.currentTime / v.duration); }}
                  onEnded={() => go(1)} className="absolute inset-0 h-full w-full bg-foreground object-cover" />
              ) : ytSlide ? (
                <div className="absolute inset-x-0 top-1/2 z-20 aspect-video -translate-y-1/2"><iframe src={`https://www.youtube-nocookie.com/embed/${ytSlide}?autoplay=1&rel=0&playsinline=1`} title={cur.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="h-full w-full" /></div>
              ) : (
                <img loading="lazy" decoding="async" src={curSlide?.image} alt={cur.title} className="absolute inset-0 h-full w-full object-cover" />
              )}
              <div className="pointer-events-none absolute inset-0" style={{ background: "var(--gradient-overlay)" }} />
              <div className="absolute inset-x-3 top-3 z-20 flex gap-1">
                {(cur.slides.length ? cur.slides : [null]).map((_, i) => (
                  <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-background/30">
                    <span className="block h-full bg-background" style={{ width: i < slide ? "100%" : i === slide ? `${tick * 100}%` : "0%" }} />
                  </span>
                ))}
              </div>
              <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "चलाउनुहोस्" : "रोक्नुहोस्"}
                className="absolute left-3 top-7 z-20 grid h-9 w-9 place-items-center rounded-full bg-foreground/40 text-background">
                {paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
              </button>
              <button type="button" onClick={() => go(-1)} aria-label="अघिल्लो" className={`absolute left-0 z-10 flex w-1/3 items-center justify-start pl-2 text-background/80 ${ytSlide ? "bottom-0 top-[70%] z-30" : "inset-y-0"}`}>
                <ChevronLeft className="h-8 w-8" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="अर्को" className={`absolute right-0 z-10 flex w-1/3 items-center justify-end pr-2 text-background/80 ${ytSlide ? "bottom-0 top-[70%] z-30" : "inset-y-0"}`}>
                <ChevronRight className="h-8 w-8" />
              </button>
              <div className="absolute inset-x-0 bottom-0 z-20 p-5 pb-8">
                {cur.category && <span className="rounded-sm bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">{cur.category}</span>}
                <DialogTitle className="mt-3 text-2xl font-bold leading-snug text-background">{cur.title}</DialogTitle>
                {curSlide?.caption && <p className="mt-3 text-base leading-relaxed text-background/90">{curSlide.caption}</p>}
                {curSlide?.link && <a href={curSlide.link} target="_blank" rel="noopener noreferrer" className="relative z-30 mt-3 inline-block rounded-sm bg-background px-3 py-1.5 text-sm font-bold text-foreground">पूरा पढ्नुहोस्</a>}
                <DialogDescription className="mt-2 text-sm text-background/75">{slide + 1} / {cur.slides.length || 1}</DialogDescription>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
  );
}

/** Homepage web stories managed in the newsroom; each slide is shown full-screen. */
const WebStoriesSection = () => {
  const { data: stories = [] } = useWebStories();
  const [open, setOpen] = useState<number | null>(null);
  const row = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: "smooth" });
  if (!stories.length) return null;

  return (
    <section className="py-8 bg-gradient-to-b from-secondary/50 to-background">
      <div className="container mx-auto">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-noto text-4xl font-bold leading-none text-accent flex items-center gap-3">
            <span className="w-1.5 h-8 bg-accent rounded-full"></span>
            वेबस्टोरिज
            <Sparkles className="h-5 w-5 animate-sparkle text-accent" aria-hidden="true" />
            <span className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded-full font-bold ml-2">
              NEW
            </span>
          </h2>
          <div className="flex gap-2">
            <button type="button" onClick={() => scroll(-1)} aria-label="अघिल्लो" className="grid h-9 w-9 place-items-center rounded-full bg-peach text-accent hover:bg-accent hover:text-accent-foreground"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => scroll(1)} aria-label="अर्को" className="grid h-9 w-9 place-items-center rounded-full bg-peach text-accent hover:bg-accent hover:text-accent-foreground"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>

        {/* Stories Grid - Horizontal Scroll on Mobile */}
        <div ref={row} className="flex snap-x gap-4 overflow-x-auto scroll-smooth pb-4 scrollbar-hide">
          {stories.map((story, index) => (
            <button
              type="button"
              key={story.id}
              onClick={() => setOpen(index)}
              aria-label={`वेबस्टोरी हेर्नुहोस्: ${story.title}`}
              className="story-card group w-[160px] flex-shrink-0 snap-start text-left sm:w-[190px] lg:w-[210px]"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Story Progress Bars */}
              <div className="story-progress-bar">
                {Array.from({ length: Math.min(story.slides.length, 6) }).map((_, i) => (
                  <span key={i}></span>
                ))}
              </div>

              {/* Story Image */}
              <img loading="lazy" decoding="async" 
                src={story.cover_image ?? story.slides[0]?.image} 
                alt={story.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {/* Story Content */}
              <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
                <h3 className="text-white text-sm font-bold line-clamp-2 mb-2 leading-snug">
                  {story.title}
                </h3>
                <div className="flex items-center justify-between">
                  <span className="text-white/80 text-xs font-medium">
                    {story.slides.length} STORIES
                  </span>
                  <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                    <Play className="w-3 h-3 text-white fill-white" />
                  </span>
                </div>
              </div>

              {/* Category Badge */}
              {story.category && (
                <span className="absolute top-10 left-2 text-[10px] font-bold text-white/90 bg-black/40 px-2 py-0.5 rounded-sm backdrop-blur-sm z-10">
                  {story.category}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <WebStoryViewer stories={stories} open={open} setOpen={setOpen} />
    </section>
  );
};

export default WebStoriesSection;
