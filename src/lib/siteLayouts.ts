/** Switchable public header/footer designs. Stored in site_settings; only layout changes, content stays the same. */
export const HEADER_LAYOUT_KEY = "header_layout";
export const FOOTER_LAYOUT_KEY = "footer_layout";

export const HEADER_LAYOUTS = [
  { id: "classic", label: "Classic Masthead", desc: "Large centered logo with a full-width category band below." },
  { id: "split", label: "Split Masthead", desc: "Logo on the left, date, search and account on the right." },
  { id: "compact", label: "Compact Bar", desc: "Small logo inside the navigation band — saves the most space." },
  { id: "portal", label: "Modern Portal", desc: "Logo left, wide search in the middle, date and account on the right." },
  { id: "live", label: "Breaking / Live", desc: "Dark top bar with a live badge, date and account above the menu." },
  { id: "hero", label: "Hero Masthead", desc: "Tall colour band with a large centred logo and Nepali date." },
] as const;

export const FOOTER_LAYOUTS = [
  { id: "classic", label: "Four Columns", desc: "Brand, categories, links and contact in four columns." },
  { id: "centered", label: "Centered Minimal", desc: "Centered logo, social icons and a single row of links." },
  { id: "compact", label: "Compact Strip", desc: "One slim band with logo, links and social icons." },
  { id: "newsletter", label: "Portal + Alerts", desc: "Five columns with a news-alert sign-up box." },
  { id: "brand", label: "Big Brand", desc: "Large logo, social icons and contact beside two link lists." },
  { id: "rich", label: "Rich Directory", desc: "Brand bar on top, every category in a grid, links below." },
] as const;

export type HeaderLayout = (typeof HEADER_LAYOUTS)[number]["id"];
export type FooterLayout = (typeof FOOTER_LAYOUTS)[number]["id"];

export const resolveHeaderLayout = (v?: string | undefined): HeaderLayout =>
  (HEADER_LAYOUTS.find((l) => l.id === v)?.id ?? "classic");
export const resolveFooterLayout = (v?: string | undefined): FooterLayout =>
  (FOOTER_LAYOUTS.find((l) => l.id === v)?.id ?? "classic");

/** Per-element switches shared by every header/footer design (one JSON value in site_settings). */
export const LAYOUT_OPTIONS_KEY = "layout_options";
export const PREVIEW_OPTIONS_STORAGE = "ronb:preview-layout-options";
export type LayoutOptions = {
  headerDate: boolean; headerSearch: boolean; headerAlerts: boolean; headerAccount: boolean; headerDashboard: boolean;
  footerCategories: boolean; footerLinks: boolean; footerSocial: boolean; footerContact: boolean; footerCopyright: string;
};
export const DEFAULT_LAYOUT_OPTIONS: LayoutOptions = {
  headerDate: true, headerSearch: true, headerAlerts: true, headerAccount: true, headerDashboard: true,
  footerCategories: true, footerLinks: true, footerSocial: true, footerContact: true, footerCopyright: "",
};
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
  { key: "footerSocial", label: "Social icons", desc: "Links from Pages → Footer details." },
  { key: "footerContact", label: "Contact details", desc: "Phone, email, address and website." },
] as const;
export function parseLayoutOptions(raw?: string | null): LayoutOptions {
  try { return { ...DEFAULT_LAYOUT_OPTIONS, ...(raw ? JSON.parse(raw) : {}) }; } catch { return DEFAULT_LAYOUT_OPTIONS; }
}
