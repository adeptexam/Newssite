export const PROFILE_PHOTO_BUCKET = "profile-photos";
export const PROFILE_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PROFILE_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateProfilePhoto(file: { type: string; size: number }): string | null {
  if (!PROFILE_PHOTO_TYPES.includes(file.type)) return "JPG, PNG वा WebP फोटो छान्नुहोस्";
  if (file.size > PROFILE_PHOTO_MAX_BYTES) return "फोटो ५ MB भन्दा सानो हुनुपर्छ";
  if (file.size === 0) return "खाली फोटो अपलोड गर्न मिल्दैन";
  return null;
}