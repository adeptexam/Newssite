import NepaliDate from "nepali-date-converter";
import { toNepaliDigits } from "@/lib/news";

/** Bikram Sambat date and Kathmandu time, e.g. "२०८३ मंसिर ७ गते १६:०६". */
export function bsDateTime(iso?: string | null | undefined): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const ktm = new Date(d.getTime() + (d.getTimezoneOffset() + 345) * 60000);
    const date = new NepaliDate(ktm).format("YYYY MMMM D", "np");
    const t = `${String(ktm.getHours()).padStart(2, "0")}:${String(ktm.getMinutes()).padStart(2, "0")}`;
    return `${date} गते ${toNepaliDigits(t)}`;
  } catch {
    return "";
  }
}
