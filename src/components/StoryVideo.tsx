import { useState } from "react";
import { Play, VideoOff } from "lucide-react";
import { youtubeId } from "@/lib/editorBlocks";

/** Plays a story's own video (uploaded file, direct link or YouTube); shows a clear notice when none is attached. */
export default function StoryVideo({ url, poster, title, autoPlay = false, className = "" }: {
  url?: string | null | undefined; poster?: string | null | undefined; title: string; autoPlay?: boolean | undefined; className?: string | undefined;
}) {
  const [failed, setFailed] = useState(false);
  const [started, setStarted] = useState(autoPlay);
  const yt = url ? youtubeId(url) : null;
  const box = `relative aspect-video w-full overflow-hidden bg-foreground ${className}`;

  if (!url || failed) {
    return (
      <div className={`${box} grid place-items-center`} role="status">
        {poster && <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />}
        <div className="relative flex flex-col items-center gap-2 px-6 text-center text-background">
          <VideoOff className="h-10 w-10 opacity-80" />
          <p className="text-lg font-bold">भिडियो उपलब्ध छैन</p>
          <p className="text-sm text-background/70">{failed ? "यो भिडियो अहिले चलाउन सकिएन।" : "यो समाचारमा भिडियो थपिएको छैन।"}</p>
        </div>
      </div>
    );
  }
  if (yt) {
    if (!started) {
      return (
        <button type="button" onClick={() => setStarted(true)} aria-label={`भिडियो हेर्नुहोस्: ${title}`} className={`${box} group`}>
          <img src={poster || `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt={title ? `${title} — भिडियो` : "भिडियो"} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          <span className="absolute inset-0 grid place-items-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-accent text-accent-foreground shadow-lg transition-transform group-hover:scale-110"><Play className="ml-1 h-7 w-7 fill-current" /></span></span>
        </button>
      );
    }
    return <div className={box}><iframe src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="h-full w-full" /></div>;
  }
  return <video key={url} src={url} poster={poster ?? undefined} controls autoPlay={autoPlay} playsInline preload="metadata" onError={() => setFailed(true)} className={`${box} object-contain`} />;
}
