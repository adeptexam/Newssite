import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const AuthorHistory = ({ postId }: { postId: string }) => {
  const { data = [] } = useQuery({
    queryKey: ["author-history", postId],
    queryFn: async () => {
      const { data } = await supabase
        .from("post_author_history")
        .select("*")
        .eq("post_id", postId)
        .order("changed_at", { ascending: false })
        .limit(50);
      return data ?? [];
    },
  });

  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm font-bold text-foreground mb-3">
        <History className="w-4 h-4 text-accent" /> Author History
      </h3>
      {data.length === 0 ? (
        <p className="text-xs text-muted-foreground">No author name changes yet.</p>
      ) : (
        <ol className="space-y-2.5 border-l-2 border-border pl-3">
          {data.map((h) => (
            <li key={h.id} className="text-xs">
              <p className="text-foreground">
                <span className="line-through text-muted-foreground">{h.old_author_name || "—"}</span>
                {" → "}
                <span className="font-bold">{h.new_author_name || "—"}</span>
              </p>
              <p className="text-muted-foreground">{new Date(h.changed_at).toLocaleString("en-GB")}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

export default AuthorHistory;
