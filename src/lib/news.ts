import { categoryPhotography } from "./categoryPhotography";
import { BRAND } from "./brand";

export type PostStatus = "draft" | "published" | "scheduled";

export interface Category {
  id: string;
  name: string;
  name_np: string;
  slug: string;
  color: string;
  sort_order: number;
  parent_id?: string | null | undefined;
  description?: string | null | undefined;
}

export interface CategoryNode extends Category {
  children: Category[];
}

export interface Post {
  audio_url?: string | null | undefined;
  video_url?: string | null | undefined;
  audio_status?: string | null | undefined;
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  seo_keywords?: string[] | null | undefined;
  content: string | null;
  image_url: string | null;
  category_id: string | null;
  author_id?: string | null | undefined;
  author_name: string | null;
  status: string;
  is_featured: boolean;
  is_breaking: boolean;
  /** Recorded + manual views; the raw parts are superadmin-only. */
  total_views?: number | null | undefined;
  is_sample?: boolean | undefined;
  source_name?: string | null | undefined;
  source_url?: string | null | undefined;
  published_at: string | null;
  scheduled_at?: string | null | undefined;
  created_at: string;
  updated_at: string;
  categories?: Pick<Category, "id" | "name" | "name_np" | "slug" | "color"> | null | undefined;
}

export const STATUS_LABEL_NP: Record<string, string> = {
  draft: "ड्राफ्ट",
  review: "समीक्षामा",
  scheduled: "तालिकाबद्ध",
  published: "प्रकाशित",
};

const NP_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

export function toNepaliDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => NP_DIGITS[Number(d)] ?? d);
}

/** Relative time in Nepali, e.g. "२ घण्टा अगाडि" */
export function timeAgoNp(iso?: string | null | undefined): string {
  if (!iso) return "";
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "भर्खरै";
  if (mins < 60) return `${toNepaliDigits(mins)} मिनेट अगाडि`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${toNepaliDigits(hours)} घण्टा अगाडि`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${toNepaliDigits(days)} दिन अगाडि`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${toNepaliDigits(months)} महिना अगाडि`;
  return `${toNepaliDigits(Math.floor(months / 12))} वर्ष अगाडि`;
}

export function slugify(input: string): string {
  const base = input
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return base || `post-${Date.now()}`;
}

export function readingTimeNp(content?: string | null | undefined): string {
  const words = (content ?? "")
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return `${toNepaliDigits(Math.max(1, Math.round(words / 180)))} मिनेट पढाइ`;
}

/** House byline used whenever a story was not written by a signed-in user. */
export const HOUSE_AUTHOR = BRAND.name;

/** Byline: the posting user's own name, otherwise the house name. */
export function displayAuthor(post?: {
  author_id?: string | null | undefined;
  author_name?: string | null | undefined;
} | null | undefined): string {
  if (post?.author_name?.trim()) return post.author_name.trim();
  return HOUSE_AUTHOR;
}

/** Role line shown under the byline. */
export function authorRole(post?: { author_id?: string | null | undefined } | null | undefined): string {
  return post?.author_id ? "संवाददाता" : "समाचार डेस्क";
}

/** Displayed views = manual starting count + genuine reads. */
export function totalViews(post: { total_views?: number | null | undefined }): number {
  return post.total_views ?? 0;
}

export const FALLBACK_IMAGE = BRAND.featuredImage;

/** Demo placeholders become credited Nepal file photos; original uploads stay untouched. */
export function storyImage(post: Parameters<typeof categoryPhotography>[0]): string {
  return categoryPhotography(post)?.url || post.image_url || FALLBACK_IMAGE;
}