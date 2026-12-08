/** Footer social links must be absolute https addresses without embedded credentials. */
export function isSafeSocialUrl(value: string): boolean {
  try {
    const u = new URL(value.trim());
    return u.protocol === "https:" && !u.username && !u.password && u.hostname.includes(".");
  } catch {
    return false;
  }
}
