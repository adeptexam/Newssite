import type { CategoryNode } from "./news";

/** The all-category directory is never limited by the curated navigation. */
export function categoryDirectory(categories: CategoryNode[]) {
  return categories.map((c) => ({
    id: c.id, label: c.name_np, url: `/category/${c.slug}`, mega: true,
    children: c.children.map((sub) => ({ id: sub.id, label: sub.name_np, url: `/category/${sub.slug}` })),
  }));
}

export function categorySlug(name: string) {
  return name.normalize("NFC").trim().toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
}