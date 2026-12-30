import { useEffect, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PROFILE_PHOTO_BUCKET, validateProfilePhoto } from "@/lib/profilePhoto";

export type ProfileForm = { full_name: string; avatar_url: string; facebook_url: string; twitter_url: string; youtube_url: string; website_url: string; bio: string };
const EMPTY: ProfileForm = { full_name: "", avatar_url: "", facebook_url: "", twitter_url: "", youtube_url: "", website_url: "", bio: "" };
const LINKS = ["facebook_url", "twitter_url", "youtube_url", "website_url"] as const;
const TEXT = {
  ne: { photoSaved: "प्रोफाइल फोटो परिवर्तन भयो", photoFailed: "फोटो अपलोड हुन सकेन", link: "लिंक https:// बाट सुरु हुनुपर्छ", saved: "प्रोफाइल सेभ भयो" },
  en: { photoSaved: "Photo updated on your author page and stories.", photoFailed: "The photo could not be uploaded.", link: "Links must start with https://", saved: "Author profile saved and live on the website." },
};

/** Loads and saves the signed-in user's own profile; shared by the reader account page and the newsroom settings. */
export function useProfileEditor(userId: string | undefined, lang: "ne" | "en") {
  const qc = useQueryClient();
  const t = TEXT[lang];
  const [form, setForm] = useState<ProfileForm>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!userId) return;
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle().then(({ data }) => {
      if (data) setForm({
        full_name: data.full_name ?? "", avatar_url: data.avatar_url ?? "", facebook_url: data.facebook_url ?? "",
        twitter_url: data.twitter_url ?? "", youtube_url: data.youtube_url ?? "", website_url: data.website_url ?? "", bio: data.bio ?? "",
      });
    });
  }, [userId]);

  const refreshAuthors = () => {
    qc.invalidateQueries({ queryKey: ["author-profile"] });
    qc.invalidateQueries({ queryKey: ["author-name"] });
  };

  const uploadPhoto = async (file?: File | undefined) => {
    if (!file || !userId) return;
    const invalid = validateProfilePhoto(file, lang);
    if (invalid) { toast.error(invalid); return; }
    setUploading(true);
    const ext = file.type === "image/jpeg" ? "jpg" : file.type === "image/webp" ? "webp" : "png";
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    try {
      const { error: uploadError } = await supabase.storage.from(PROFILE_PHOTO_BUCKET).upload(path, file, { contentType: file.type });
      if (uploadError) throw uploadError;
      const { data, error: linkError } = await supabase.storage.from(PROFILE_PHOTO_BUCKET).createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (linkError || !data?.signedUrl) throw linkError || new Error(t.photoFailed);
      const { error } = await supabase.from("profiles").update({ avatar_url: data.signedUrl }).eq("id", userId).select("id").single();
      if (error) {
        await supabase.storage.from(PROFILE_PHOTO_BUCKET).remove([path]);
        throw error;
      }
      setForm((current) => ({ ...current, avatar_url: data.signedUrl }));
      refreshAuthors();
      toast.success(t.photoSaved);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.photoFailed);
    } finally {
      setUploading(false);
    }
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId || uploading) return;
    if (LINKS.some((k) => form[k].trim() && !/^https:\/\//.test(form[k].trim()))) { toast.error(t.link); return; }
    setBusy(true);
    const clean = { ...Object.fromEntries(Object.entries(form).filter(([k]) => k !== "avatar_url").map(([k, v]) => [k, v.trim().slice(0, k === "bio" ? 600 : 300) || null])), avatar_url: form.avatar_url || null };
    const { error } = await supabase.from("profiles").update(clean).eq("id", userId).select("id").single();
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(t.saved);
    refreshAuthors();
  };

  return { form, setForm, busy, uploading, uploadPhoto, save };
}
