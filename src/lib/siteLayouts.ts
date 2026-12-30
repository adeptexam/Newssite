/** Header and footer element switches and copyright line: one JSON value in site_settings. */
export const LAYOUT_OPTIONS_KEY = "layout_options";
export type LayoutOptions = {
  headerDate: boolean; headerSearch: boolean; headerAlerts: boolean; headerAccount: boolean; headerDashboard: boolean;
  footerCategories: boolean; footerLinks: boolean; footerSocial: boolean; footerContact: boolean; footerCopyright: string;
  footerCategoriesTitle: string; footerLinksTitle: string; footerContactTitle: string;
};
export const DEFAULT_LAYOUT_OPTIONS: LayoutOptions = {
  headerDate: true, headerSearch: true, headerAlerts: true, headerAccount: true, headerDashboard: true,
  footerCategories: true, footerLinks: true, footerSocial: true, footerContact: true, footerCopyright: "",
  footerCategoriesTitle: "", footerLinksTitle: "", footerContactTitle: "",
};
/** Footer column headings; blank uses the default shown. */
export const FOOTER_TITLE_FIELDS = [
  { key: "footerCategoriesTitle", label: "Categories column", fallback: "श्रेणीहरू" },
  { key: "footerLinksTitle", label: "Links column", fallback: "लिंकहरू" },
  { key: "footerContactTitle", label: "Contact column", fallback: "सम्पर्क" },
] as const;
export const HEADER_OPTION_FIELDS = [
  { key: "headerDate", label: "Nepali date", desc: "Today's date pill." },
  { key: "headerSearch", label: "Search", desc: "Search button and search box." },
  { key: "headerAlerts", label: "News alerts bell", desc: "Saved-search alert bell." },
  { key: "headerAccount", label: "Login / My account", desc: "Reader account button." },
  { key: "headerDashboard", label: "Dashboard button", desc: "Shown to newsroom staff only." },
] as const;
export const FOOTER_OPTION_FIELDS = [
  { key: "footerCategories", label: "Categories", desc: "Category list column." },
  { key: "footerLinks", label: "Footer menu links", desc: "Links from the footer menu." },
  { key: "footerSocial", label: "Social icons", desc: "Your social media links." },
  { key: "footerContact", label: "Contact details", desc: "Phone, email, address and website." },
] as const;
export function parseLayoutOptions(raw?: string | null): LayoutOptions {
  try { return { ...DEFAULT_LAYOUT_OPTIONS, ...(raw ? JSON.parse(raw) : {}) }; } catch { return DEFAULT_LAYOUT_OPTIONS; }
}
export const copyrightText = (value: string, year: number, brand: string) => value.replaceAll("{year}", String(year)).replaceAll("{brand}", brand);
