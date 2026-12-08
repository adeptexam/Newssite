/** Server-side env lookup for the ported backend services (falls back to the public Vite names for URL/key). */
const FALLBACKS: Record<string, string[]> = {
  SUPABASE_URL: ["SUPABASE_URL", "VITE_SUPABASE_URL"],
  SUPABASE_ANON_KEY: ["SUPABASE_ANON_KEY", "SUPABASE_PUBLISHABLE_KEY", "VITE_SUPABASE_PUBLISHABLE_KEY"],
};

export function env(name: string): string | undefined {
  for (const key of FALLBACKS[name] ?? [name]) {
    const v = process.env[key];
    if (v) return v;
  }
  return undefined;
}
