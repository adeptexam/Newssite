import { describe, expect, it } from "vitest";
import { copyrightText, parseLayoutOptions } from "../src/lib/siteLayouts";
import { catalogueMenus } from "../src/lib/menuCatalogue";

describe("standard header and footer", () => {
  it("shows every header and footer element until the admin turns one off", () => {
    expect(parseLayoutOptions(undefined).headerSearch).toBe(true);
    expect(parseLayoutOptions("not json").footerContact).toBe(true);
    expect(parseLayoutOptions(JSON.stringify({ footerSocial: false })).footerSocial).toBe(false);
  });
  it("fills the year and site name into the copyright line", () => {
    expect(copyrightText("© {year} {brand}", 2083, "RONB Update")).toBe("© 2083 RONB Update");
  });
  it("reads saved header and footer links separately", () => {
    const raw = JSON.stringify({ primary: [{ id: "a", label: "खेलकुद", url: "/category/sports", children: [] }], footer: [{ id: "b", label: "सम्पर्क", url: "/contact", children: [] }] });
    expect(catalogueMenus(raw).primary.map((m) => m.url)).toEqual(["/category/sports"]);
    expect(catalogueMenus(raw).footer.map((m) => m.label)).toEqual(["सम्पर्क"]);
  });
});
