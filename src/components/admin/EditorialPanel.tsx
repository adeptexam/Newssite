import { confirmDialog } from "@/components/ConfirmDialog";
import { adminTimeAgo } from "@/lib/adminLanguage";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, History, MessageSquareWarning, RotateCcw, Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

import { Button } from "@/components/ui/button";

interface Revision { id: string; title: string; excerpt: string | null; content: string | null; status: string | null; created_at: string }

interface Props {
  postId: string;
  status: string;
  onRestore: (r: Revision) => void;
  onSentBack: () => void;
}

const box = "w-full rounded-md border border-border bg-background px-2.5 py-2 text-sm outline-hidden focus:border-accent";

/** Revision history, reporter feedback and public corrections for one story. */
const EditorialPanel = ({ postId, status, onRestore, onSentBack }: Props) => {
  const { can } = useAuth();
  const qc = useQueryClient();
  const canEdit = can("posts.publish");
  const [note, setNote] = useState("");
  const [correction, setCorrection] = useState("");

  const { data: revisions = [] } = useQuery({
    queryKey: ["revisions", postId],
    queryFn: async () => {
      const { data, error } = await supabase.from("post_revisions").select("id,title,excerpt,content,status,created_at")
        .eq("post_id", postId).order("created_at", { ascending: false }).limit(30);
      if (error) throw error;
      return (data ?? []) as Revision[];
    },
  });
  const { data: feedback } = useQuery({
    queryKey: ["rejection-note", postId],
    queryFn: async () => {
      const { data } = await supabase.from("posts").select("rejection_note").eq("id", postId).maybeSingle();
      return data?.rejection_note ?? null;
    },
  });
  const { data: corrections = [] } = useQuery({
    queryKey: ["corrections", postId],
    queryFn: async () => {
      const { data } = await supabase.from("post_corrections").select("id,correction_text,applied_at").eq("post_id", postId).order("applied_at", { ascending: false });
      return data ?? [];
    },
  });

  const sendBack = async () => {
    if (note.trim().length < 5) { toast.error("Describe the changes required for the reporter."); return; }
    const { error } = await supabase.from("posts").update({ status: "draft", rejection_note: note.trim(), published_at: null, scheduled_at: null }).eq("id", postId);
    if (error) { toast.error("Unable to send."); return; }
    toast.success("Post returned to the reporter with feedback.");
    setNote("");
    qc.invalidateQueries({ queryKey: ["rejection-note", postId] });
    qc.invalidateQueries({ queryKey: ["admin", "posts"] });
    onSentBack();
  };

  const addCorrection = async () => {
    if (correction.trim().length < 5) { toast.error("Enter the correction details."); return; }
    const { error } = await supabase.from("post_corrections").insert({ post_id: postId, correction_text: correction.trim() });
    if (error) { toast.error("Unable to add the correction."); return; }
    setCorrection("");
    toast.success("The correction notice will appear on the public post.");
    qc.invalidateQueries({ queryKey: ["corrections", postId] });
  };

  const removeCorrection = async (cid: string) => {
    await supabase.from("post_corrections").delete().eq("id", cid);
    qc.invalidateQueries({ queryKey: ["corrections", postId] });
  };

  return (
    <div className="space-y-5">
      {feedback && (
        <div className="rounded-md border border-border bg-secondary/60 p-3 text-sm">
          <p className="flex items-center gap-1.5 font-bold"><MessageSquareWarning className="h-4 w-4 text-primary" /> Editor Feedback</p>
          <p className="mt-1 whitespace-pre-line text-muted-foreground">{feedback}</p>
        </div>
      )}

      {canEdit && status === "review" && (
        <div className="space-y-2">
          <p className="text-sm font-bold">Return with Feedback</p>
          <textarea className={box} rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} placeholder="Describe the required changes…" />
          <Button type="button" variant="outline" size="sm" onClick={sendBack}><Send className="h-4 w-4" /> Return to Reporter</Button>
        </div>
      )}

      {canEdit && status === "published" && (
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-sm font-bold"><AlertCircle className="h-4 w-4" /> Public Corrections</p>
          <textarea className={box} rows={2} value={correction} onChange={(e) => setCorrection(e.target.value)} maxLength={500} placeholder="e.g. A previously reported figure has been corrected." />
          <Button type="button" variant="outline" size="sm" onClick={addCorrection}>Add Correction</Button>
          {corrections.map((c) => (
            <p key={c.id} className="flex items-start justify-between gap-2 text-xs text-muted-foreground">
              <span>{adminTimeAgo(c.applied_at)} — {c.correction_text}</span>
              <button type="button" className="text-destructive" onClick={() => removeCorrection(c.id)}>Remove</button>
            </p>
          ))}
        </div>
      )}

      <div>
        <p className="flex items-center gap-1.5 text-sm font-bold"><History className="h-4 w-4" /> Revisions ({revisions.length})</p>
        {!revisions.length && <p className="mt-1 text-xs text-muted-foreground">Previous versions appear here after you save an edit.</p>}
        <ul className="mt-2 max-h-64 space-y-1.5 overflow-y-auto">
          {revisions.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 rounded-md border border-border p-2 text-xs">
              <span className="min-w-0">
                <span className="block truncate font-semibold text-foreground">{r.title}</span>
                <span className="text-muted-foreground">{adminTimeAgo(r.created_at)}</span>
              </span>
              <button type="button" className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary"
                onClick={async () => { if (await confirmDialog("Restore this revision in the editor? Save Changes to apply it.")) onRestore(r); }}>
                <RotateCcw className="h-3.5 w-3.5" /> Restore
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default EditorialPanel;
