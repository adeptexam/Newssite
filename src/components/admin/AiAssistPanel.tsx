import { useState } from "react";
import { aiArticleAssist } from "@/lib/ai-article-assist.functions";
import { invokeServerFn } from "@/lib/invokeServerFn";
import { WandSparkles, Loader2, Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

type Result = { headlines: string[]; summary: string; keywords: string[] };

interface Props {
  content: string;
  onHeadline: (h: string) => void;
  onSummary: (s: string) => void;
  onKeywords: (k: string[]) => void;
  onPaste: (html: string) => void;
}

const AiAssistPanel = ({ content, onHeadline, onSummary, onKeywords, onPaste }: Props) => {
  const [paste, setPaste] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Result | null>(null);

  const run = async () => {
    const text = paste.trim() || content;
    if (text.replace(/<[^>]*>/g, " ").trim().length < 80) {
      { toast.error("Write a few paragraphs before requesting AI suggestions."); return; }
    }
    if (paste.trim() && !content.trim()) {
      onPaste(paste.trim().split(/\n{2,}/).map((p) => `<p>${p.replace(/</g, "&lt;")}</p>`).join(""));
    }
    setBusy(true);
    const { data, error } = await invokeServerFn(aiArticleAssist, { text });
    setBusy(false);
    if (error || data?.error) {
      let msg = data?.error;
      try { msg = msg ?? (await (error as { context?: { json?: () => Promise<{ error?: string }> } })?.context?.json?.())?.error; } catch { /* ignore */ }
      { toast.error(msg ?? "Unable to generate AI suggestions."); return; }
    }
    setRes(data as Result);
  };

  return (
    <div className="rounded-lg border border-border border-t-4 border-t-accent bg-card p-4 shadow-card sm:p-5">
      <div className="flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-sm bg-primary text-primary-foreground">
          <WandSparkles className="w-4 h-4" />
        </span>
        <span>
          <h3 className="font-bold leading-tight text-foreground">RONB Update AI Assistant</h3>
          <span className="text-xs text-muted-foreground">Headlines, excerpt and SEO keywords</span>
        </span>
      </div>
      <textarea rows={3} value={paste} onChange={(e) => setPaste(e.target.value)}
        placeholder="Paste post content here, or leave blank to use the editor content."
        className="mt-3 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40" />
      <button type="button" onClick={run} disabled={busy} className="ok-btn ok-btn-accent mt-2 text-sm disabled:opacity-60">
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <WandSparkles className="w-4 h-4" />}
        {busy ? "Generating suggestions…" : "Generate AI Suggestions"}
      </button>

      {res && (
        <div className="mt-4 space-y-4">
          <div>
            <p className="text-xs font-bold text-muted-foreground mb-1.5">Suggested Headlines</p>
            <div className="space-y-1.5">
              {res.headlines.map((h) => (
                <button key={h} type="button" onClick={() => { onHeadline(h); toast.success("Headline applied."); }}
                  className="w-full text-left flex items-start gap-2 rounded-lg bg-card border border-border px-3 py-2 text-sm font-semibold hover:border-accent">
                  <Check className="w-4 h-4 mt-0.5 text-accent shrink-0" /> {h}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground mb-1.5">Excerpt</p>
            <p className="rounded-lg bg-card border border-border px-3 py-2 text-sm">{res.summary}</p>
            <button type="button" onClick={() => { onSummary(res.summary); toast.success("Excerpt applied."); }}
              className="mt-1.5 text-xs font-bold text-accent">Use as Excerpt</button>
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground mb-1.5">SEO Keywords</p>
            <div className="flex flex-wrap gap-1.5">
              {res.keywords.map((k) => (
                <span key={k} className="rounded-full bg-card border border-border px-2.5 py-0.5 text-xs">{k}</span>
              ))}
            </div>
            <div className="mt-1.5 flex gap-4">
              <button type="button" onClick={() => { onKeywords(res.keywords); toast.success("Keywords applied."); }}
                className="text-xs font-bold text-accent">Apply to Post</button>
              <button type="button" onClick={() => { navigator.clipboard.writeText(res.keywords.join(", ")); toast.success("Copied."); }}
                className="inline-flex items-center gap-1 text-xs font-bold text-accent"><Copy className="w-3 h-3" /> Copy All</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiAssistPanel;
