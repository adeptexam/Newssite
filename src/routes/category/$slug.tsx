import { createFileRoute, notFound } from "@tanstack/react-router";
import { categoryHead, routeHead } from "@/lib/routeHead";
import CategoryPage from "@/pages/CategoryPage";
import { allCategoriesOptions, categoryPostsOptions } from "@/hooks/useNews";

export const Route = createFileRoute("/category/$slug")({
  // Stories ship in the first HTML so search engines and slow phones get them without scripts.
  loader: async ({ params, context }) => {
    const [categories] = await Promise.allSettled([
      context.queryClient.ensureQueryData(allCategoriesOptions()),
      context.queryClient.ensureQueryData(categoryPostsOptions(params.slug)),
    ]);
    // A failed read is not a missing category: the page then loads in the browser and offers a retry.
    if (categories.status === "rejected") return null;
    const category = categories.value.find((c) => c.slug === params.slug);
    if (!category) throw notFound();
    return { category, parent: categories.value.find((c) => c.id === category.parent_id) ?? null };
  },
  head: ({ loaderData }) => loaderData
    ? categoryHead(loaderData.category, loaderData.parent)
    : routeHead("समाचार श्रेणी", "RONB Update मा विषयगत समाचार पढ्नुहोस्।"),
  component: CategoryPage,
});
