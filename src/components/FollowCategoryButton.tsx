import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@/lib/router-compat";
import { Bell, BellRing } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

/** Lets a signed-in reader follow a category; sends visitors to sign up. */
const FollowCategoryButton = ({ categoryId }: { categoryId?: string | undefined }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: follows = [] } = useQuery({
    queryKey: ["follows", user?.id],
    enabled: !!user,
    queryFn: async () => (await supabase.from("category_follows").select("category_id,last_seen_at")).data ?? [],
  });
  if (!categoryId) return null;
  const following = follows.some((f) => f.category_id === categoryId);

  const toggle = async () => {
    if (!user) return navigate("/auth");
    const { error } = following
      ? await supabase.from("category_follows").delete().eq("category_id", categoryId).eq("user_id", user.id)
      : await supabase.from("category_follows").insert({ user_id: user.id, category_id: categoryId });
    if (error) { toast.error(error.message); return; }
    toast.success(following ? "फलो हटाइयो" : "श्रेणी फलो गरियो — नयाँ समाचार प्रोफाइलमा देखिनेछ");
    qc.invalidateQueries({ queryKey: ["follows"] });
  };

  return (
    <button type="button" onClick={toggle} className={following ? "cmd-chip-active inline-flex items-center gap-1.5" : "cmd-chip inline-flex items-center gap-1.5"}>
      {following ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
      {following ? "फलो गरिँदै" : "फलो गर्नुहोस्"}
    </button>
  );
};

export default FollowCategoryButton;
