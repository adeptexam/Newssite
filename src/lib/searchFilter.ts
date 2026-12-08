import { PROVINCES } from "@/components/ProvinceNews";
import type { Post } from "@/lib/news";

export const haystack = (p: Post) =>
  `${p.title} ${p.excerpt ?? ""} ${p.content ?? ""} ${p.categories?.name_np ?? ""} ${p.source_name ?? ""}`;

export const provinceOf = (p: Post) => {
  const h = haystack(p);
  return PROVINCES.find((pr) => pr.keywords.some((k) => h.includes(k)));
};

export function matchPost(p: Post, params: URLSearchParams): boolean {
  const q = (params.get("q") ?? "").trim().toLowerCase();
  const cat = params.get("cat") ?? "";
  const prov = PROVINCES.find((x) => x.id === params.get("prov"));
  const src = params.get("src") ?? "";
  const from = params.get("from");
  const to = params.get("to");
  if (q && !haystack(p).toLowerCase().includes(q)) return false;
  if (cat && p.categories?.slug !== cat) return false;
  if (prov && !prov.keywords.some((k) => haystack(p).includes(k))) return false;
  if (src && p.source_name !== src) return false;
  if (params.get("breaking") === "1" && !p.is_breaking) return false;
  const t = new Date(p.published_at ?? p.created_at).getTime();
  if (from && t < new Date(`${from}T00:00:00`).getTime()) return false;
  if (to && t > new Date(`${to}T23:59:59`).getTime()) return false;
  return true;
}

/** Human-readable summary of a filter combination. */
export function describeParams(params: URLSearchParams): string {
  const parts: string[] = [];
  const q = params.get("q");
  if (q) parts.push(`“${q}”`);
  const prov = PROVINCES.find((x) => x.id === params.get("prov"));
  if (params.get("cat")) parts.push(params.get("cat")!);
  if (prov) parts.push(prov.name);
  if (params.get("src")) parts.push(params.get("src")!);
  if (params.get("breaking") === "1") parts.push("ब्रेकिङ");
  if (params.get("from") || params.get("to")) parts.push(`${params.get("from") ?? "…"} – ${params.get("to") ?? "…"}`);
  return parts.join(" · ") || "सबै समाचार";
}
