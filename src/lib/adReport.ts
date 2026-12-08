import type { Ad as FullAd } from "@/hooks/useAds";

export type Ad = Pick<FullAd, "id" | "name" | "is_active" | "starts_at" | "ends_at" | "created_at" | "image_url"> & { updated_at?: string | undefined };
export type AdStatus = "active" | "scheduled" | "expired" | "inactive";

export const AD_STATUS_LABEL: Record<AdStatus, string> = {
  active: "Active",
  scheduled: "Scheduled",
  expired: "Expired",
  inactive: "Inactive",
};

export function adStatus(ad: Ad, now = new Date()): AdStatus {
  if (ad.ends_at && new Date(ad.ends_at) < now) return "expired";
  if (!ad.is_active) return "inactive";
  if (ad.starts_at && new Date(ad.starts_at) > now) return "scheduled";
  return "active";
}

/** When the ad ran: start (schedule or creation) to end (schedule end, last change if switched off, or now). */
export function runPeriod(ad: Ad, now = new Date()) {
  const start = new Date(ad.starts_at ?? ad.created_at);
  const status = adStatus(ad, now);
  const ongoing = status === "active" && !ad.ends_at;
  const end = ad.ends_at ? new Date(Math.min(+new Date(ad.ends_at), +now)) : status === "inactive" && ad.updated_at ? new Date(ad.updated_at) : now;
  const days = Math.max(1, Math.ceil((+end - +start) / 86400000));
  return { start, end, days: status === "scheduled" ? 0 : days, ongoing };
}
