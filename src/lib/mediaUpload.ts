import { supabase } from "@/integrations/supabase/client";
import { toWebp } from "@/lib/webp";

export type MediaKind = "image" | "video" | "file";

export const MEDIA_LIMITS: Record<MediaKind, { bytes: number; accept: string; label: string }> = {
  image: { bytes: 8 * 1024 * 1024, accept: "image/jpeg,image/png,image/webp,image/gif", label: "JPG, PNG, WebP or GIF up to 8 MB" },
  video: { bytes: 50 * 1024 * 1024, accept: "video/mp4,video/webm,video/quicktime", label: "MP4, WebM or MOV up to 50 MB" },
  file: { bytes: 20 * 1024 * 1024, accept: ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.csv,image/*", label: "PDF, Office, ZIP, text or images up to 20 MB" },
};

export const kindOf = (mime?: string | null | undefined): MediaKind =>
  mime?.startsWith("image/") ? "image" : mime?.startsWith("video/") ? "video" : "file";

export type MediaItem = { id?: string | undefined; url: string; name: string; mime: string; alt?: string | undefined; caption?: string | undefined };

/** Uploads into the caller's owner-scoped media folder and records it in the media library. */
export async function uploadMedia(original: File, userId: string, kind?: MediaKind | undefined): Promise<MediaItem> {
  const file = kindOf(original.type) === "image" && kind !== "file" ? await toWebp(original) : original;
  const k = kind ?? kindOf(file.type);
  const limit = MEDIA_LIMITS[k];
  if (kind && kind !== "file" && kindOf(file.type) !== kind) throw new Error(`Choose a ${kind} file (${limit.label}).`);
  if (!file.size || file.size > limit.bytes) throw new Error(`${file.name}: ${limit.label}.`);
  const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
  const path = `media/${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("site-assets").upload(path, file, { contentType: file.type || "application/octet-stream" });
  if (error) throw error;
  const { data: signed, error: e2 } = await supabase.storage.from("site-assets").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  if (e2 || !signed) { await supabase.storage.from("site-assets").remove([path]); throw e2 ?? new Error("Unable to create the file URL."); }
  const { data, error: e3 } = await supabase.from("media_assets")
    .insert({ file_url: signed.signedUrl, file_path: path, filename: file.name, mime_type: file.type || null, uploaded_by: userId })
    .select("id").single();
  if (e3) throw e3;
  return { id: data.id, url: signed.signedUrl, name: file.name, mime: file.type };
}
