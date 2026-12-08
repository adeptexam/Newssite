import { Bell } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useSavedSearches } from "@/hooks/useSavedSearches";
import { toNepaliDigits } from "@/lib/news";

const SearchAlertBell = () => {
  const { user, totalNew } = useSavedSearches();
  if (!user) return null;
  return (
    <Link
      to="/search#saved"
      className="relative grid h-10 w-10 place-items-center rounded-md text-nav-ink transition-colors hover:bg-nav-muted hover:text-nav-brand"
      aria-label="सेभ गरिएका खोजका सूचना"
      title="सेभ गरिएका खोजका सूचना"
    >
      <Bell className="w-5 h-5" />
      {totalNew > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
          {toNepaliDigits(totalNew > 99 ? "99+" : totalNew)}
        </span>
      )}
    </Link>
  );
};

export default SearchAlertBell;
