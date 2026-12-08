import { useParams } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, FileText, Eye } from "lucide-react";
import SiteLayout from "@/components/SiteLayout";
import NewsCard from "@/components/NewsCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuthorPosts } from "@/hooks/useNews";
import { toNepaliDigits, totalViews } from "@/lib/news";

const ROLE_NP: Record<string, string> = { superadmin: "प्रधान सम्पादक", admin: "सम्पादक", editor: "संवाददाता" };

const AuthorPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: profile, isLoading } = useQuery({
    queryKey: ["author-profile", id],
    enabled: !!id,
    queryFn: async () => {
      const { data } = await supabase.rpc("author_profile", { _id: id! });
      return data?.[0] ?? null;
    },
  });
  const { data: posts = [] } = useAuthorPosts(id);

  useTitle(profile?.username);

  if (!isLoading && !profile) {
    return (
      <SiteLayout>
        <main className="container mx-auto py-20 text-center text-muted-foreground">लेखक भेटिएन।</main>
      </SiteLayout>
    );
  }

  const views = posts.reduce((n, p) => n + totalViews(p), 0);

  return (
    <SiteLayout>
      <div className="ok-ink-band">
        <div className="container mx-auto py-10 md:py-14 flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-20 h-20 md:w-24 md:h-24 shrink-0 rounded-full bg-primary-light grid place-items-center text-3xl font-extrabold overflow-hidden ring-4 ring-primary-foreground/15">
            {profile?.avatar_url ? (
              <img loading="lazy" decoding="async" src={profile.avatar_url} alt={profile.username ?? ""} className="w-full h-full object-cover" />
            ) : (
              profile?.username?.charAt(0)
            )}
          </div>
          <div>
            <p className="ok-kicker !text-primary-foreground/70">लेखक</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mt-1">{profile?.username ?? "…"}</h1>
            <p className="mt-1 text-primary-foreground/75">{ROLE_NP[profile?.role ?? ""] ?? "संवाददाता"}</p>
            {profile?.bio && <p className="mt-3 max-w-2xl text-primary-foreground/85">{profile.bio}</p>}
            <div className="mt-3 flex flex-wrap gap-3 text-sm font-bold">
              {([["Facebook", profile?.facebook_url], ["X", profile?.twitter_url], ["YouTube", profile?.youtube_url], ["वेबसाइट", profile?.website_url]] as const)
                .filter(([, u]) => u && /^https:\/\//.test(u))
                .map(([n, u]) => <a key={n} href={u!} target="_blank" rel="noopener noreferrer" className="rounded-full bg-primary-foreground/10 px-3 py-1 hover:bg-accent">{n}</a>)}
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-primary-foreground/80">
              <span className="inline-flex items-center gap-1.5"><FileText className="w-4 h-4" /> {toNepaliDigits(posts.length)} समाचार</span>
              <span className="inline-flex items-center gap-1.5"><Eye className="w-4 h-4" /> {toNepaliDigits(views)} पाठक</span>
              {profile?.joined_at && (
                <span className="inline-flex items-center gap-1.5"><CalendarDays className="w-4 h-4" /> {new Date(profile.joined_at).toLocaleDateString("ne-NP")} देखि</span>
              )}
            </div>
          </div>
        </div>
      </div>
      <main className="container mx-auto py-8">
        <div className="ok-section-heading"><h2>{profile?.username} का समाचार</h2></div>
        {!posts.length ? (
          <p className="ok-surface p-10 text-center text-muted-foreground">अहिलेसम्म कुनै समाचार प्रकाशित छैन।</p>
        ) : (
          <div className="grid gap-x-8 lg:grid-cols-2">
            {posts.map((p) => <NewsCard key={p.id} post={p} variant="wide" />)}
          </div>
        )}
      </main>
    </SiteLayout>
  );
};

function useTitle(name?: string | null | undefined) {
  if (typeof document !== "undefined" && name) document.title = `${name} — लेखक`;
}

export default AuthorPage;
