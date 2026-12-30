import { createFileRoute, notFound } from "@tanstack/react-router";
import { routeHead } from "@/lib/routeHead";
import AuthorPage from "@/pages/AuthorPage";
import { authorProfileOptions } from "@/lib/authorProfile";

export const Route = createFileRoute("/author/$id")({
  loader: async ({ params, context }) => {
    // undefined = the read failed (the page retries in the browser); null = no such author.
    const profile = await context.queryClient.ensureQueryData(authorProfileOptions(params.id)).catch(() => undefined);
    if (profile === null) throw notFound();
    return profile ? { name: profile.username, bio: profile.bio } : null;
  },
  head: ({ loaderData, params }) => routeHead(
    loaderData?.name ? `${loaderData.name} — लेखक` : "लेखक परिचय",
    loaderData?.bio?.trim().slice(0, 160) || "RONB Update का लेखकको परिचय र प्रकाशित समाचार।",
    "profile", `/author/${params.id}`),
  component: AuthorPage,
});
