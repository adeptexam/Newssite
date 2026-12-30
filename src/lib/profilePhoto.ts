export const PROFILE_PHOTO_BUCKET = "profile-photos";
export const PROFILE_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PROFILE_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateProfilePhoto(file: { type: string; size: number }, lang: "ne" | "en" = "ne"): string | null {
  const en = lang === "en";
  if (!PROFILE_PHOTO_TYPES.includes(file.type)) return en ? "Choose a JPG, PNG or WebP photo." : "JPG, PNG वा WebP फोटो छान्नुहोस्";
  if (file.size > PROFILE_PHOTO_MAX_BYTES) return en ? "The photo must be 5 MB or smaller." : "फोटो ५ MB भन्दा सानो हुनुपर्छ";
  if (file.size === 0) return en ? "This photo file is empty." : "खाली फोटो अपलोड गर्न मिल्दैन";
  return null;
}