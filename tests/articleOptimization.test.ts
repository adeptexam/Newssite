import { describe, expect, it } from "vitest";
import { anchorOptimization, contentFingerprint, extractiveOptimization, optimizationColumns, previousSlugs, publicationSlug, readOptimization, topicSlug, type ArticleOptimization } from "@/lib/articleOptimization";
import { articleHead, SITE_URL } from "@/lib/seo";

const data: ArticleOptimization = {
  meta_title: "काठमाडौंमा पुस्तक प्रदर्शनी", meta_description: "काठमाडौंमा पुस्तक प्रदर्शनी सुरु भएको आयोजकले जनाएको छ।",
  keywords: ["पुस्तक प्रदर्शनी", "Kathmandu book exhibition"], direct_answer: "काठमाडौंमा पुस्तक प्रदर्शनी सुरु भएको छ।",
  takeaways: ["काठमाडौंमा पुस्तक प्रदर्शनी सुरु भएको छ।"], faq: [], people: ["राम", "कल्पित व्यक्ति"], organizations: [], locations: ["काठमाडौं"],
  context: "आयोजकका अनुसार।", facts: [{ fact: "प्रदर्शनी सुरु भयो", evidence: "पुस्तक प्रदर्शनी सुरु भयो" }, { fact: "असत्य तथ्य", evidence: "दस लाख सहभागी" }], related_slugs: ["books", "invented"],
};
describe("article optimization rules", () => {
  it("prepares source-only metadata without invented facts or changing the article", () => {
    const title = "काठमाडौंमा पुस्तक प्रदर्शनी";
    const content = "<p>काठमाडौंमा पुस्तक प्रदर्शनी सुरु भएको आयोजकले जनाएको छ। आज पाठकहरूले पुस्तक अवलोकन गरेका छन्।</p>";
    const prepared = extractiveOptimization(title, content);
    expect(prepared.meta_title).toBe(title);
    expect(prepared.meta_description).toBe("काठमाडौंमा पुस्तक प्रदर्शनी सुरु भएको आयोजकले जनाएको छ।");
    expect(prepared.facts).toEqual([]);
    expect(prepared.faq).toEqual([]);
    expect(readOptimization(prepared)).not.toBeNull();
    expect(optimizationColumns(prepared, title, content)).not.toHaveProperty("content");
  });
  it("does not treat an incomplete package as ready", () => {
    expect(readOptimization({ meta_title: "काठमाडौं", meta_description: "विवरण मात्र" })).toBeNull();
    expect(readOptimization(data)?.meta_title).toBe("काठमाडौंमा पुस्तक प्रदर्शनी");
  });
  it("normalizes topic keywords into a descriptive slug", () => {
    expect(topicSlug("Karnali Khelkud Mahakumbha")).toBe("karnali-khelkud-mahakumbha");
    expect(anchorOptimization({ ...data, url_slug: "Kathmandu Book Exhibition" }, "काठमाडौं").url_slug).toBe("kathmandu-book-exhibition");
  });
  it("preserves old URL aliases during regeneration", () => {
    const columns = optimizationColumns(data, "समाचार", "समाचार", { previous_slugs: ["samachar-1pdokw0", "old-url"] });
    expect(previousSlugs(columns.optimization_data)).toEqual(["samachar-1pdokw0", "old-url"]);
  });
  it("never replaces published or manually chosen slugs automatically", () => {
    expect(publicationSlug("samachar-1pdokw0", "karnali-khelkud", true, false)).toBe("samachar-1pdokw0");
    expect(publicationSlug("my-keyword-url", "karnali-khelkud", false, true)).toBe("my-keyword-url");
    expect(publicationSlug("samachar-1pdokw0", "karnali-khelkud", false, false)).toBe("karnali-khelkud");
  });
  it("rejects executable source URLs and uncontrolled schema fields", () => {
    expect(readOptimization({ ...data, technical: { citation: "javascript:alert(1)" } })).toBeNull();
    expect(readOptimization({ ...data, technical: { datePublished: "2020-01-01" } })).toBeNull();
  });
  it("uses manual schema and social edits in the real head output", () => {
    const edited = { ...data, schema_type: "AnalysisNewsArticle" as const,
      technical: { headline: "पुस्तक प्रदर्शनी विश्लेषण", author_name: "सम्पादक", og_title: "प्रदर्शनी विशेष", twitter_description: "काठमाडौंको पुस्तक प्रदर्शनी सम्बन्धी विशेष जानकारी।", home_label: "मुख्य पृष्ठ" } };
    const post = { title: "काठमाडौंमा पुस्तक प्रदर्शनी", slug: "kathmandu-book-exhibition", excerpt: null, content: "समाचार", image_url: null,
      author_name: "डेस्क", published_at: "2026-11-26T00:00:00Z", updated_at: "2026-11-26T01:00:00Z", ...optimizationColumns(edited, "समाचार", "समाचार") };
    const head = articleHead(post);
    const schemas = JSON.parse(head.scripts[0]?.children ?? "[]") as Array<Record<string, unknown>>;
    expect(schemas[0]?.["@type"]).toBe("AnalysisNewsArticle");
    expect(schemas[0]?.["headline"]).toBe("पुस्तक प्रदर्शनी विश्लेषण");
    expect(schemas[0]?.["datePublished"]).toBe("2026-11-26T00:00:00Z");
    expect(schemas[0]?.["dateModified"]).toBe("2026-11-26T01:00:00Z");
    expect(head.meta.find((m) => "property" in m && m.property === "og:title")?.content).toBe("प्रदर्शनी विशेष");
    expect(head.meta.find((m) => "name" in m && m.name === "twitter:description")?.content).toBe("काठमाडौंको पुस्तक प्रदर्शनी सम्बन्धी विशेष जानकारी।");
    expect(head.links[0]?.href).toBe(`${SITE_URL}/post/kathmandu-book-exhibition`);
  });
  it("keeps only evidence quotes present in the news", () => {
    const anchored = anchorOptimization(data, "काठमाडौंमा रामले भने: पुस्तक प्रदर्शनी सुरु भयो", ["books"]);
    expect(anchored.facts).toEqual([{ fact: "प्रदर्शनी सुरु भयो", evidence: "पुस्तक प्रदर्शनी सुरु भयो" }]);
  });
  it("does not add invented people", () => {
    expect(anchorOptimization(data, "राम काठमाडौं पुगे").people).toEqual(["राम"]);
  });
  it("only links supplied published candidates", () => {
    expect(anchorOptimization(data, "काठमाडौं", ["books"]).related_slugs).toEqual(["books"]);
  });
  it("detects title and body changes for automatic regeneration", () => {
    expect(contentFingerprint("शीर्षक", "समाचार")).not.toBe(contentFingerprint("नयाँ शीर्षक", "समाचार"));
    expect(contentFingerprint("शीर्षक", "समाचार")).not.toBe(contentFingerprint("शीर्षक", "नयाँ समाचार"));
  });
  it("stores a complete ready package without changing content or slug", () => {
    const columns = optimizationColumns(data, "शीर्षक", "समाचार");
    expect(columns.optimization_status).toBe("ready");
    expect(columns).not.toHaveProperty("slug");
    expect(columns).not.toHaveProperty("content");
  });
  it("uses saved metadata and self-referencing canonical without FAQ rich-result claims", () => {
    const head = articleHead({ id: "1", title: "समाचार", slug: "old-url", excerpt: null, content: "समाचार", image_url: null,
      category_id: null, author_name: "सम्पादक", status: "published", is_featured: false, is_breaking: false,
      published_at: "2026-11-26T00:00:00Z", created_at: "2026-11-26T00:00:00Z", updated_at: "2026-11-26T00:00:00Z",
      ...optimizationColumns(data, "समाचार", "समाचार") });
    expect(head.links).toEqual([{ rel: "canonical", href: `${SITE_URL}/post/old-url` }]);
    const schemas = JSON.parse(head.scripts[0]?.children ?? "[]") as Array<Record<string, unknown>>;
    expect(schemas[0]?.["@type"]).toBe("NewsArticle");
    expect(schemas[1]?.["@type"]).toBe("BreadcrumbList");
    expect(schemas.some((s) => s["@type"] === "FAQPage")).toBe(false);
  });
});