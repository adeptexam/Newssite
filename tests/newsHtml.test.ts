import { expect, it } from "vitest";
import { sanitizeHtml, toHtml, splitArticleHtml } from "@/lib/newsHtml";
it("removes script, handlers and unsafe URLs without requiring a DOM", () => {
  const result = sanitizeHtml('<script>alert(1)</script><img src="https://example.com/photo.jpg" onerror="alert(1)"><a href="javascript:alert(1)">लिंक</a>');
  expect(result).not.toContain("script"); expect(result).not.toContain("onerror"); expect(result).toContain('src="https://example.com/photo.jpg"');
});
it("preserves editorial lists and video embeds", () => {
  const result = sanitizeHtml('<ul><li>तथ्य</li></ul><iframe src="https://www.youtube.com/embed/abc" allowfullscreen></iframe>');
  expect(result).toContain("<li>तथ्य</li>"); expect(result).toContain("https://www.youtube.com/embed/abc");
});
it("escapes plain news text", () => {
  expect(toHtml("५ < १० & २० > १०")).toBe("<p>५ &lt; १० &amp; २० &gt; १०</p>");
});
it("splits only between top-level paragraphs on server and browser", () => {
  const html = '<p>१</p><details><summary>सार</summary><p>भित्र</p></details><p>२</p><p>३</p><p>४</p>';
  const [top, bottom] = splitArticleHtml(html);
  expect(top).toContain('<details><summary>सार</summary><p>भित्र</p></details>');
  expect(top).toContain('<p>२</p>'); expect(bottom).toBe('<p>३</p><p>४</p>');
});