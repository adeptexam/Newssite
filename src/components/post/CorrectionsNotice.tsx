import { useQuery } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { timeAgoNp } from "@/lib/news";

/** Public "सच्याइएको" notice listing editorial corrections on a story. */
const CorrectionsNotice = ({ postId }: { postId: string }) => {
  const { data = [] } = useQuery({
    queryKey: ["corrections", postId],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("post_corrections")
        .select("id,correction_text,applied_at")
        .eq("post_id", postId)
        .order("applied_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
  if (!data.length) return null;
  return (
    <aside className="mt-5 rounded-md border border-border bg-secondary/60 p-4 text-sm" aria-label="सच्याइएको">
      <p className="flex items-center gap-2 font-bold text-foreground">
        <AlertCircle className="h-4 w-4 text-primary" /> सच्याइएको
      </p>
      <ul className="mt-2 space-y-2">
        {data.map((c) => (
          <li key={c.id} className="leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">{timeAgoNp(c.applied_at)}:</span> {c.correction_text}
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default CorrectionsNotice;
