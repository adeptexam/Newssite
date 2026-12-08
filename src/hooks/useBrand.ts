import { BRAND } from "@/lib/brand";
import { useSiteSettings, type SettingsMap } from "@/hooks/useSettings";

/** Social networks the settings page can edit, in display order. */
export const SOCIAL_KEYS = [
  { key: "social_facebook", name: "Facebook" },
  { key: "social_x", name: "X" },
  { key: "social_youtube", name: "YouTube" },
  { key: "social_instagram", name: "Instagram" },
  { key: "social_tiktok", name: "TikTok" },
] as const;

/** Saved value that hides a network from the footer even when it has a default link. */
export const HIDDEN_SOCIAL = "-";

const DEFAULT_SOCIAL: Record<string, string> = Object.fromEntries(
  BRAND.socials.map((s) => [SOCIAL_KEYS.find((k) => k.name === s.name)?.key ?? s.name, s.url]),
);

/** Saved settings override the built-in brand; blank fields fall back to it. */
export function resolveBrand(s: SettingsMap) {
  const v = (k: string, d: string) => (s[k]?.trim() ? s[k].trim() : d);
  const phone = v("brand_phone", BRAND.phone);
  const logo = v("brand_logo", BRAND.logo);
  return {
    name: v("brand_name", BRAND.name),
    fullName: v("brand_full_name", BRAND.fullName),
    description: v("brand_description", BRAND.description),
    website: v("brand_website", BRAND.website),
    phone,
    phoneHref: `tel:${phone.replace(/[^\d+]/g, "")}`,
    email: v("brand_email", ""),
    address: v("brand_address", ""),
    logo,
    footerLogo: v("brand_footer_logo", logo),
    favicon: v("brand_favicon", "/favicon.png"),
    placeholder: v("brand_placeholder", BRAND.featuredImage),
    ogImage: v("brand_og_image", BRAND.featuredImage),
    socials: SOCIAL_KEYS.filter((k) => s[k.key]?.trim() !== HIDDEN_SOCIAL).map((k) => ({ name: k.name, url: v(k.key, DEFAULT_SOCIAL[k.key] ?? "") })).filter((x) => x.url),
  };
}

export type Brand = ReturnType<typeof resolveBrand>;

export function useBrand(): Brand {
  const { data = {} } = useSiteSettings();
  return resolveBrand(data);
}
