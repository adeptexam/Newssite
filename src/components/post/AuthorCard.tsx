import { Link } from "@/lib/router-compat";
import { ArrowRight } from "lucide-react";
import { BRAND } from "@/lib/brand";

const AuthorCard = ({ name, role = "समाचार डेस्क", authorId, avatarUrl }: { name: string; avatarUrl?: string | null | undefined; role?: string | undefined; count?: number | undefined; authorId?: string | null | undefined }) => (
  <section className="ok-surface mt-8 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
    <div className="w-14 h-14 shrink-0 overflow-hidden rounded-full grid place-items-center text-lg font-extrabold ok-ink-band">
      {avatarUrl ? <img src={avatarUrl} alt={name} className="h-full w-full object-cover" loading="lazy" /> : name.trim().charAt(0)}
    </div>
    <div className="min-w-0 flex-1">
      <p className="font-extrabold text-foreground">{name}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{role} · {BRAND.name}</p>
      <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
        राजनीति, समाज र अन्तर्राष्ट्रिय मामिलामा रिपोर्टिङ गर्दै आउनुभएको छ।
      </p>
    </div>
    <Link
      to={authorId ? `/author/${authorId}` : `/search?q=${encodeURIComponent(name)}`}
      className="ok-btn ok-btn-accent text-sm whitespace-nowrap self-start sm:self-auto"
    >
      लेखकका सबै समाचार <ArrowRight className="w-4 h-4" />
    </Link>
  </section>
);

export default AuthorCard;
