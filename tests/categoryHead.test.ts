import { expect, test } from "vitest";
import { categoryHead } from "@/lib/routeHead";
import { SITE_URL } from "@/lib/seo";

test("each category page has its own title, address and breadcrumb", () => {
  const sports = categoryHead({ name_np: "खेलकुद", slug: "sports" });
  const cricket = categoryHead({ name_np: "क्रिकेट", slug: "cricket" }, { name_np: "खेलकुद", slug: "sports" });
  expect(sports.meta[0]).toEqual({ title: "खेलकुद समाचार — RONB Update" });
  expect(cricket.meta[0]).not.toEqual(sports.meta[0]);
  expect(cricket.links).toEqual([{ rel: "canonical", href: `${SITE_URL}/category/cricket` }]);
  const crumbs = JSON.parse(cricket.scripts[0]!.children).itemListElement as { item: string }[];
  expect(crumbs.map((c) => c.item)).toEqual([`${SITE_URL}/`, `${SITE_URL}/category/sports`, `${SITE_URL}/category/cricket`]);
});
