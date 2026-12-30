import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const demoLeaderboard = new URL("../assets/ads/ad-leaderboard.webp", import.meta.url).href;
const demoBillboard = new URL("../assets/ads/ad-billboard.webp", import.meta.url).href;
const demoBox = new URL("../assets/ads/ad-box.webp", import.meta.url).href;
const demoTall = new URL("../assets/ads/ad-tall.webp", import.meta.url).href;

export interface Ad {
  id: string;
  name: string;
  slot: string;
  image_url: string | null;
  link_url: string | null;
  html: string | null;
  image_path?: string | null | undefined;
  image_width?: number | null | undefined;
  image_height?: number | null | undefined;
  is_active: boolean;
  sort_order: number;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Every ad placement the site renders, in reading order.
 * `size` is the recommended upload in pixels and `aspect` the CSS ratio the
 * site reserves, so uploaded banners keep their proportions everywhere.
 */
export const AD_SLOTS = [
  { key: "header", group: "All Pages", label: "Below Header (Leaderboard)", hint: "Below navigation on every page", ratio: "wide", size: "970 × 90", aspect: "970/90" },
  { key: "popup", group: "All Pages", label: "Popup Ad", hint: "Once per day when a page opens; dismissible", ratio: "box", size: "600 × 500", aspect: "6/5" },
  { key: "sticky_bottom", group: "All Pages", label: "Sticky Bottom Banner", hint: "Fixed at the bottom of the screen; dismissible", ratio: "wide", size: "728 × 90", aspect: "728/90" },
  { key: "footer", group: "All Pages", label: "Above Footer", hint: "At the end of every page", ratio: "wide", size: "970 × 90", aspect: "970/90" },
  { key: "home_top", group: "Homepage", label: "Homepage — Below Featured Posts", hint: "After featured posts", ratio: "wide", size: "970 × 250", aspect: "970/250" },
  { key: "home_feed", group: "Homepage", label: "Homepage — News Feed", hint: "After the latest posts row", ratio: "wide", size: "728 × 90", aspect: "728/90" },
  { key: "home_mid", group: "Homepage", label: "Homepage — Between Categories", hint: "Between category sections", ratio: "wide", size: "970 × 250", aspect: "970/250" },
  { key: "post_top", group: "Post Pages", label: "Post — Below Title", hint: "Above the featured image", ratio: "wide", size: "728 × 90", aspect: "728/90" },
  { key: "post_mid", group: "Post Pages", label: "Post — Within Content", hint: "Automatically inserted within post content", ratio: "box", size: "300 × 250", aspect: "300/250" },
  { key: "post_bottom", group: "Post Pages", label: "Post — Bottom", hint: "Above tags and comments", ratio: "wide", size: "728 × 90", aspect: "728/90" },
  { key: "sidebar_top", group: "Sidebar", label: "Sidebar — Top", hint: "Above trending posts", ratio: "box", size: "300 × 250", aspect: "300/250" },
  { key: "sidebar_mid", group: "Sidebar", label: "Sidebar — Middle", hint: "Between trending and recent posts", ratio: "box", size: "300 × 250", aspect: "300/250" },
  { key: "sidebar_bottom", group: "Sidebar", label: "Sidebar — Bottom (Skyscraper)", hint: "Sticky while scrolling", ratio: "box", size: "300 × 600", aspect: "1/2" },
  { key: "category_top", group: "Category Pages", label: "Category — Top", hint: "After the category heading", ratio: "wide", size: "970 × 90", aspect: "970/90" },
] as const;

export const SLOT_INFO: Record<string, (typeof AD_SLOTS)[number]> = Object.fromEntries(AD_SLOTS.map((s) => [s.key, s]));

/** Uploads an ad picture to private storage and returns a long-lived public link. */
export async function uploadAdImage(file: File): Promise<{ url: string; path: string; width: number; height: number }> {
  if (!file.type.startsWith("image/")) throw new Error("Upload an image file only.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Image must be no larger than 5 MB.");
  const bitmap = await createImageBitmap(file);
  const width = bitmap.width, height = bitmap.height;
  bitmap.close();
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${crypto.randomUUID()}.${ext}`;
  const up = await supabase.storage.from("ad-images").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (up.error) throw up.error;
  const signed = await supabase.storage.from("ad-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  if (signed.error) throw signed.error;
  return { url: signed.data.signedUrl, path, width, height };
}

export async function removeAdImage(path?: string | null | undefined) {
  if (path) await supabase.storage.from("ad-images").remove([path]);
}

export const SLOT_LABEL: Record<string, string> = Object.fromEntries(
  AD_SLOTS.map((s) => [s.key, s.label]),
);

/** Public: active ads for one placement. */
export function useSlotAds(slot: string) {
  return useQuery({
    queryKey: ["ads", "public"],
    queryFn: async (): Promise<Ad[]> => {
      const { data, error } = await supabase
        .from("ads")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      const now = Date.now();
      return ((data ?? []) as Ad[]).filter(
        (a) =>
          (!a.starts_at || new Date(a.starts_at).getTime() <= now) &&
          (!a.ends_at || new Date(a.ends_at).getTime() >= now),
      );
    },
    staleTime: 60 * 1000,
    select: (ads) => ads.filter((ad) => ad.slot === slot),
  });
}

/** Staff: every ad, active or not. */
export function useAllAds() {
  return useQuery({
    queryKey: ["ads", "all"],
    queryFn: async (): Promise<Ad[]> => {
      const { data, error } = await supabase
        .from("ads")
        .select("*")
        .order("slot", { ascending: true })
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Ad[];
    },
  });
}

export function useSaveAd() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ad: Omit<Partial<Ad>, "id"> & { id?: string | undefined; slot: string; name: string }) => {
      const payload = {
        name: ad.name,
        slot: ad.slot,
        image_url: ad.image_url || null,
        image_path: ad.image_path || null,
        image_width: ad.image_width || null,
        image_height: ad.image_height || null,
        link_url: ad.link_url || null,
        html: ad.html || null,
        is_active: ad.is_active ?? true,
        sort_order: ad.sort_order ?? 0,
        starts_at: ad.starts_at || null,
        ends_at: ad.ends_at || null,
      };
      if (ad.id) {
        const { error } = await supabase.from("ads").update(payload).eq("id", ad.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("ads").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ads"] }),
  });
}

export function useDeleteAd() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ad: { id: string; image_path?: string | null | undefined }) => {
      const { error } = await supabase.from("ads").delete().eq("id", ad.id);
      if (error) throw error;
      await removeAdImage(ad.image_path);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ads"] }),
  });
}

/** Settings key that switches one whole placement off. */
export const slotOffKey = (slot: string) => `ad_slot_off_${slot}`;

const DEMO_SIZE = new Map<string, [number, number]>([
  [demoLeaderboard, [1920, 355]], [demoBillboard, [1920, 640]], [demoBox, [1200, 1008]], [demoTall, [450, 1490]],
]);
/** Pixel size of the sample banner a slot shows, so its space can be reserved before it loads. */
export function demoAdSize(slot: string, mobile = false): [number, number] {
  return DEMO_SIZE.get(demoAdImage(slot, mobile)) ?? [1920, 355];
}

/** Sample ad shown in an empty placement until the newsroom uploads a real ad. */
export function demoAdImage(slot: string, mobile = false): string {
  const [w, h] = (SLOT_INFO[slot]?.size ?? "728 × 90").split("×").map((n) => parseInt(n.trim(), 10));
  const r = (w || 728) / (h || 90);
  if (r < 0.8) return mobile ? demoBox : demoTall;
  if (r < 2) return demoBox;
  if (r < 6 || mobile) return demoBillboard;
  return demoLeaderboard;
}
