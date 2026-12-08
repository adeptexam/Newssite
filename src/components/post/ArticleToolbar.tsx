import { useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { toNepaliDigits } from "@/lib/news";
import { bodyPx, FONT_SIZES_PX } from "@/lib/fontScale";

interface Props {
  title: string;
  postId: string;
  audioUrl?: string | null | undefined;
  audioStatus?: string | null | undefined;
  fontLevel: number;
  onFontLevel: (level: number) => void;
}

const fmt = (s: number) => {
  if (!Number.isFinite(s)) return "००:००";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return toNepaliDigits(`${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`);
};

const SPEEDS = [1, 1.25, 1.5, 0.75];

/** Article tools: listen to the story and change text size (sharing/saving live in ShareBar). */
const ArticleToolbar = ({ title, postId, audioUrl, audioStatus, fontLevel, onFontLevel }: Props) => {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(0);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) void a.play();
    else a.pause();
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3 sm:flex-nowrap sm:gap-4 sm:p-4">
      {audioUrl ? (
        <div className="flex min-w-0 flex-1 basis-full items-center gap-3 rounded-md bg-secondary px-3 py-2 sm:basis-auto">
          <audio
            ref={audio}
            src={audioUrl}
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          />
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "रोक्नुहोस्" : "समाचार सुन्नुहोस्"}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-foreground text-foreground hover:border-accent hover:text-accent"
          >
            {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
          </button>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={time}
            onChange={(e) => { if (audio.current) audio.current.currentTime = Number(e.target.value); }}
            aria-label="अडियो प्रगति"
            className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[hsl(var(--accent))]"
          />
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{fmt(time)} / {fmt(duration)}</span>
          <button
            type="button"
            onClick={() => {
              const n = (speed + 1) % SPEEDS.length;
              setSpeed(n);
              if (audio.current) audio.current.playbackRate = SPEEDS[n] ?? 1;
            }}
            aria-label="सुन्ने गति"
            className="shrink-0 rounded-sm px-1.5 py-1 text-xs font-semibold text-foreground hover:bg-card"
          >
            {SPEEDS[speed]}x
          </button>
          <button
            type="button"
            onClick={() => { if (audio.current) audio.current.muted = !muted; setMuted(!muted); }}
            aria-label={muted ? "आवाज खोल्नुहोस्" : "आवाज बन्द गर्नुहोस्"}
            className="shrink-0 text-foreground hover:text-accent"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      ) : (
        <p className="min-w-0 flex-1 basis-full text-sm text-muted-foreground sm:basis-auto">
          {audioStatus === "processing" ? "यो समाचारको अडियो तयार हुँदैछ…" : "यो समाचारको अडियो उपलब्ध छैन।"}
        </p>
      )}

      <div className="ml-auto flex items-center gap-2">
        <div className="flex overflow-hidden rounded-md bg-secondary" role="group" aria-label="अक्षरको आकार">
          <button
            type="button"
            onClick={() => onFontLevel(fontLevel - 1)}
            disabled={fontLevel <= 0}
            aria-label="अक्षर सानो"
            className="h-11 px-3 text-sm font-semibold text-foreground hover:bg-accent-soft hover:text-accent disabled:opacity-40"
          >
            अ-
          </button>
          <span className="grid min-w-[3.25rem] place-items-center border-l border-border px-2 text-sm font-semibold tabular-nums text-foreground" aria-live="polite" title="अक्षरको आकार">
            {toNepaliDigits(String(bodyPx(fontLevel)))}px
          </span>
          <button
            type="button"
            onClick={() => onFontLevel(fontLevel + 1)}
            disabled={fontLevel >= FONT_SIZES_PX.length - 1}
            aria-label="अक्षर ठूलो"
            className="h-11 border-l border-border px-3 text-lg font-semibold text-foreground hover:bg-accent-soft hover:text-accent disabled:opacity-40"
          >
            अ+
          </button>
        </div>
      </div>
    </div>
  );
};

export default ArticleToolbar;
