import { Link } from "@/lib/router-compat";
import { Newspaper, ArrowRight } from "lucide-react";

interface EmptyNewsroomProps {
  title?: string | undefined;
  description?: string | undefined;
  actionHref?: string | undefined;
  actionLabel?: string | undefined;
}

const EmptyNewsroom = ({
  title = "अझै कुनै समाचार प्रकाशित छैन",
  description = "नयाँ समाचार प्रकाशित भएपछि यहाँ देखिनेछ।",
  actionHref = "/",
  actionLabel = "होमपेजमा जानुहोस्",
}: EmptyNewsroomProps) => (
  <div className="border-y border-border bg-surface p-10 text-center md:p-14">
    <span className="grid place-items-center w-14 h-14 mx-auto rounded-xl bg-secondary text-accent">
      <Newspaper className="w-7 h-7" />
    </span>
    <h2 className="mt-5 text-2xl font-extrabold text-foreground">{title}</h2>
    <p className="mx-auto mt-2 max-w-md text-muted-foreground">{description}</p>
    <Link
      to={actionHref}
      className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
    >
      {actionLabel} <ArrowRight className="w-4 h-4" />
    </Link>
  </div>
);

export default EmptyNewsroom;