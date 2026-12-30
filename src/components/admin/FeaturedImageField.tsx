import { useRef, useState } from "react";
import { ImagePlus, Images, Loader2, RefreshCw, Sparkles, Trash2 } from "lucide-react";
import { toWebp } from "@/lib/webp";
import { generateAiPhoto } from "@/lib/ai-photo.functions";
import { MediaLibraryDialog } from "@/components/editor/MediaDialogs";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export default function FeaturedImageField({ value, onChange, disabled = false, onBusyChange, aiTitle }: {
  aiTitle?: string | undefined;
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean | undefined;
  onBusyChange: (busy: boolean) => void;
}) {
  const { user } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [lib, setLib] = useState(false);
  const upload = async (picked?: File | undefined) => {
    const file = picked ? await toWebp(picked) : picked;
    if (!file || !user || disabled || busy) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      toast.error("Choose a JPG, PNG, WebP or GIF image.");
      return;
    }
    if (!file.size || file.size > 8 * 1024 * 1024) {
      toast.error("Choose a non-empty image no larger than 8 MB.");
      return;
    }
    setBusy(true);
    onBusyChange(true);
    const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" }[file.type];
    const path = `media/${user.id}/${crypto.randomUUID()}.${extension}`;
    let uploaded = false;
    try {
      const { error } = await supabase.storage.from("site-assets").upload(path, file, { contentType: file.type });
      if (error) throw error;
      uploaded = true;
      const { data, error: signingError } = await supabase.storage.from("site-assets").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (signingError || !data?.signedUrl) throw signingError ?? new Error("Unable to create the image URL.");
      onChange(data.signedUrl);
      toast.success("Image ready. Save Changes to apply it.");
    } catch {
      if (uploaded) await supabase.storage.from("site-assets").remove([path]);
      toast.error("Image upload failed. Please try again.");
    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  };
  const [aiBusy, setAiBusy] = useState(false);
  const makeAi = async () => {
    if (!aiTitle?.trim()) { toast.error("Write the headline first."); return; }
    setAiBusy(true); onBusyChange(true);
    try {
      const r = await generateAiPhoto({ data: { title: aiTitle } });
      if ("url" in r && r.url) { onChange(r.url); toast.success("AI photo ready. Save Changes to apply it."); }
      else toast.error(("error" in r && r.error) || "Could not generate the photo.");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not generate the photo."); }
    finally { setAiBusy(false); onBusyChange(false); }
  };
  return (
    <div className="space-y-3">
      <div className="aspect-[16/9] overflow-hidden rounded-lg border border-border bg-secondary/50 grid place-items-center" aria-busy={busy}>
        {value ? <img src={value} alt="Featured image preview" className="h-full w-full object-contain" /> : <ImagePlus className="h-8 w-8 text-muted-foreground" />}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" aria-label="Featured image file" hidden
        onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; void upload(file); }} />
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" className="flex-1" disabled={disabled || busy} onClick={() => input.current?.click()}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : value ? <RefreshCw className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />}
          {busy ? "Uploading…" : value ? "Replace Image" : "Upload Image"}
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={disabled || busy} onClick={() => setLib(true)} title="Choose from Media Library">
          <Images className="h-4 w-4" /> Library
        </Button>
        {value && <Button type="button" variant="outline" size="sm" disabled={disabled || busy} onClick={() => onChange("")} aria-label="Remove featured image" title="Remove featured image">
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>}
      </div>
      {aiTitle !== undefined && (
        <Button type="button" variant="secondary" size="sm" className="w-full" disabled={disabled || busy || aiBusy} onClick={makeAi}>
          {aiBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {aiBusy ? "Generating photo… (about 30s)" : "Generate AI Photo from headline"}
        </Button>
      )}
      <MediaLibraryDialog open={lib} opts={{ kind: "image", title: "Featured Image", button: "Set Featured Image" }}
        onDone={(r) => { setLib(false); if (r?.[0]) onChange(r[0].url); }} />
      <details>
        <summary className="cursor-pointer text-xs font-semibold text-muted-foreground">Edit Image URL</summary>
        <label htmlFor="image" className="mt-2 block text-xs text-muted-foreground">Image URL</label>
        <input id="image" type="url" value={value} maxLength={4096} disabled={disabled || busy} onChange={(event) => onChange(event.target.value)} placeholder="https://…"
          className="mt-1 w-full min-w-0 rounded-lg border border-border bg-card px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40" />
      </details>
    </div>
  );
}