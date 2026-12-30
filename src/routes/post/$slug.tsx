import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import PostPage from "@/pages/PostPage";
import { articleQueryOptions } from "@/lib/articleQuery";
import { articleHead } from "@/lib/seo";
import { siteSettingsOptions } from "@/hooks/useSettings";

export const Route = createFileRoute("/post/$slug")({
  loader: async ({ params, context }) => {
    // Settings ship with the story so switched-off parts (such as the audio player) never flash up.
    const [post] = await Promise.all([
      context.queryClient.ensureQueryData(articleQueryOptions(params.slug)),
      context.queryClient.prefetchQuery(siteSettingsOptions()),
    ]);
    if (!post) throw notFound();
    if (post.slug !== params.slug) throw redirect({ to: "/post/$slug", params: { slug: post.slug }, statusCode: 301 });
    return post;
  },
  head: ({ loaderData }) => loaderData ? articleHead(loaderData) : {},
  component: PostPage,
});
