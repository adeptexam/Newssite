import { useEffect, useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const input = "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40";

/** Landing page for emailed password-reset links. */
const ResetPassword = () => {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setReady(true);
    const { data } = supabase.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("next") ?? "");
    if (password.length < 12) { toast.error("पासवर्ड कम्तीमा १२ अक्षरको हुनुपर्छ"); return; }
    if (password !== String(fd.get("confirm") ?? "")) { toast.error("दुवै पासवर्ड मिलेनन्"); return; }
    const { error } = await supabase.auth.updateUser({ password });
    if (error?.code === "weak_password") { toast.error("यो पासवर्ड चुहिएको वा कमजोर सूचीमा छ। अर्को बलियो पासवर्ड राख्नुहोस्।"); return; }
    if (error) { toast.error("पासवर्ड परिवर्तन हुन सकेन; नयाँ लिंक माग्नुहोस्"); return; }
    await supabase.auth.signOut({ scope: "global" });
    toast.success("पासवर्ड परिवर्तन भयो। फेरि लगइन गर्नुहोस्।");
    navigate("/auth", { replace: true });
  };

  return (
    <main className="min-h-screen grid place-items-center bg-background p-6">
      <form onSubmit={submit} className="w-full max-w-sm rounded-xl border border-border bg-card p-6 space-y-3">
        <h1 className="text-2xl font-extrabold">नयाँ पासवर्ड</h1>
        {!ready ? (
          <p className="text-sm text-muted-foreground">यो पेज इमेलमा आएको रिसेट लिंकबाट मात्र खुल्छ।</p>
        ) : (
          <>
            <input name="next" type="password" autoComplete="new-password" placeholder="नयाँ पासवर्ड (कम्तीमा १२ अक्षर)" minLength={12} required className={input} />
            <input name="confirm" type="password" autoComplete="new-password" placeholder="नयाँ पासवर्ड फेरि" minLength={12} required className={input} />
            <Button type="submit" className="w-full">सेभ गर्नुहोस्</Button>
          </>
        )}
      </form>
    </main>
  );
};

export default ResetPassword;
