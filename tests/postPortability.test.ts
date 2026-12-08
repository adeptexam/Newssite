import { describe, expect, it } from "vitest";
import { buildBloggerXml, buildWordPressXml, cdata, fromWpStatus, matchCategory, toWpStatus, uniqueSlug, wpDate, type PortablePost } from "../src/lib/postPortability";

const site = { title: "RONB Update", url: "https://example.com/", description: "News" };
const post: PortablePost = {
  title: "काठमाडौंमा वर्षा", slug: "kathmandu-rain", content: "<p>a ]]> b</p>", excerpt: "सार",
  status: "draft", published_at: "2026-11-02T10:05:09Z", updated_at: null, author: "RONB Update",
  categories: [{ name: "समाचार", slug: "news" }], tags: ["मौसम"], image_url: "https://img/x.jpg",
};

describe("post import/export", () => {
  it("maps published to publish and everything else to draft", () => {
    expect(toWpStatus("published")).toBe("publish");
    expect(toWpStatus("scheduled")).toBe("draft");
    expect(fromWpStatus("publish")).toBe("published");
    expect(fromWpStatus("pending")).toBe("draft");
  });
  it("formats WordPress GMT dates", () => {
    expect(wpDate("2026-11-02T10:05:09Z")).toBe("2026-11-02 10:05:09");
  });
  it("keeps ]]> safe inside CDATA", () => {
    expect(cdata("a]]>b")).toBe("<![CDATA[a]]]]><![CDATA[>b]]>");
  });
  it("writes a WXR 1.2 post with category, tag, draft status and featured image attachment", () => {
    const xml = buildWordPressXml([post], site);
    expect(xml).toContain("<wp:wxr_version>1.2</wp:wxr_version>");
    expect(xml).toContain('<category domain="category" nicename="news"><![CDATA[समाचार]]></category>');
    expect(xml).toContain('<category domain="post_tag" nicename="मौसम">');
    expect(xml).toContain("<wp:status><![CDATA[draft]]></wp:status>");
    expect(xml).toContain("<wp:attachment_url><![CDATA[https://img/x.jpg]]></wp:attachment_url>");
  });
  it("writes Blogger drafts and labels", () => {
    const xml = buildBloggerXml([post], site);
    expect(xml).toContain("<app:draft>yes</app:draft>");
    expect(xml).toContain('term="समाचार"');
    expect(xml).toContain('term="मौसम"');
  });
  it("matches categories by slug or Nepali name", () => {
    const cats = [{ id: "1", name: "Politics", name_np: "राजनीति", slug: "politics" }];
    expect(matchCategory({ name: "राजनीति", slug: "" }, cats)?.id).toBe("1");
    expect(matchCategory({ name: "x", slug: "POLITICS" }, cats)?.id).toBe("1");
    expect(matchCategory({ name: "Sports", slug: "sports" }, cats)).toBeUndefined();
  });
  it("makes duplicate slugs unique", () => {
    const taken = new Set(["a", "a-2"]);
    expect(uniqueSlug("a", taken)).toBe("a-3");
    expect(uniqueSlug("b", taken)).toBe("b");
  });
});
