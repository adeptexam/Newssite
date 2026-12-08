import { useState } from "react";
import { Film, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MediaLibraryDialog } from "@/components/editor/MediaDialogs";
import StoryVideo from "@/components/StoryVideo";

/** Attach the story's own video: upload, pick from the library, or paste a YouTube / direct video link. */
export default function VideoField({ value, poster, onChange, disabled = false, hint }: {
  value: string; poster?: string | undefined; onChange: (url: string) => void; disabled?: boolean | undefined; hint?: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-3">
      {value
        ? <StoryVideo url={value} poster={poster} title="Story video preview" className="rounded-lg" />
        : <div className="grid aspect-video place-items-center rounded-lg border border-dashed border-border bg-secondary/50 text-center text-xs text-muted-foreground"><span><Film className="mx-auto mb-1 h-7 w-7" />No video attached</span></div>}
      <div className="flex gap-2">
        <Button type="button" size="sm" className="flex-1" disabled={disabled} onClick={() => setOpen(true)}>
          <Film className="h-4 w-4" /> {value ? "Replace Video" : "Add Video"}
        </Button>
        {value && <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => onChange("")} aria-label="Remove video" title="Remove video">
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>}
      </div>
      <p className="text-xs text-muted-foreground">{hint ?? "Upload MP4/WebM, choose from the library, or insert a YouTube link. Shown in Video News and at the top of the article."}</p>
      <MediaLibraryDialog open={open} opts={{ kind: "video", title: "Story Video", button: "Use Video" }}
        onDone={(r) => { setOpen(false); if (r?.[0]) onChange(r[0].url); }} />
    </div>
  );
}
