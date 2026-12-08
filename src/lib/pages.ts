import { STATIC_PAGE_SLUGS } from "@/lib/staticPages";

export const PAGE_STATUSES = ["published", "pending", "scheduled", "draft", "trash"] as const;
export type PageStatus = (typeof PAGE_STATUSES)[number];

/** Standard pages keep their short addresses; new pages live under /page/. */
export const pagePath = (slug: string) => ((STATIC_PAGE_SLUGS as readonly string[]).includes(slug) ? `/${slug}` : `/page/${slug}`);

export const slugifyPage = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

/** A scheduled page is live once its date has passed (the database applies the same rule for readers). */
export const isPageLive = (status: string, scheduledAt: string | null | undefined, now = Date.now()) =>
  status === "published" || (status === "scheduled" && !!scheduledAt && new Date(scheduledAt).getTime() <= now);
