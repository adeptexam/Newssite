import { Link } from "@/lib/router-compat";
import { BRAND } from "@/lib/brand";

export interface AuthorProfile {
  id: string;
  username: string | null;
  avatar_url: string | null;
  role: string | null;
  bio: string | null;
  facebook_url: string | null;
  twitter_url: string | null;
  youtube_url: string | null;
  website_url: string | null;
}

/** Author card under each article: real profile photo, name, role and bio from the author's profile. */
const AuthorBio = ({ profile, name, role }: { profile: AuthorProfile | null; name: string; role: string }) => {
  const bio = profile?.bio?.trim() || `${name} ${BRAND.name} समाचार कक्षका लागि नेपाल र विश्वका ताजा घटनाक्रम लेख्नुहुन्छ।`;
  const links = [
    ["Facebook", profile?.facebook_url], ["X", profile?.twitter_url], ["YouTube", profile?.youtube_url], ["वेबसाइट", profile?.website_url],
  ].filter((l): l is [string, string] => typeof l[1] === "string" && /^https?:\/\//.test(l[1]));
  return (
    <aside aria-label="लेखकको परिचय" className="mt-8 grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-lg border border-border bg-card p-4 sm:p-5">
      <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full ok-ink-band text-xl font-extrabold">
        {profile?.avatar_url
          ? <img src={profile.avatar_url} alt={`${name}को फोटो`} width={64} height={64} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          : name.charAt(0)}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-muted-foreground">{role}</p>
        {profile?.id
          ? <Link to={`/author/${profile.id}`} className="font-bold text-foreground hover:text-accent" rel="author">{name}</Link>
          : <span className="font-bold text-foreground">{name}</span>}
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{bio}</p>
        {links.length > 0 && (
          <p className="mt-2 flex flex-wrap gap-x-3 text-xs font-semibold">
            {links.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer me" className="text-accent hover:underline">{label}</a>)}
          </p>
        )}
      </div>
    </aside>
  );
};

export default AuthorBio;
