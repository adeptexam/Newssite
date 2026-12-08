import { formatDistanceToNow } from "date-fns";

/** Newsroom-only formatting; public Nepali formatting remains unchanged. */
export const adminNumber = (value: string | number) => String(value);

export const adminTimeAgo = (value?: string | null | undefined) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : formatDistanceToNow(date, { addSuffix: true });
};

export const POST_STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  review: "Pending Review",
  scheduled: "Scheduled",
  published: "Published",
};