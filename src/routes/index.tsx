import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/seo";
import Index from "@/pages/Index";
import { allCategoriesOptions, publishedPostsOptions } from "@/hooks/useNews";
import { homepageSectionsOptions } from "@/hooks/useHomepageSections";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{title:"RONB Update — नेपाली समाचार र अपडेट"},{name:"description",content:"नेपाल र विश्वका ताजा समाचार, राजनीति, समाज र खेलकुदका अपडेट।"},{property:"og:title",content:"RONB Update — नेपाली समाचार र अपडेट"},{property:"og:description",content:"नेपाल र विश्वका ताजा समाचार, राजनीति, समाज र खेलकुदका अपडेट।"},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary_large_image"},{property:"og:url",content:SITE_URL+"/"}], links: [{rel:"canonical",href:SITE_URL+"/"}] }),
  // Fetch the first screen of news on the server so stories arrive with the HTML.
  loader: async ({ context }) => {
    await Promise.allSettled([
      context.queryClient.ensureQueryData(publishedPostsOptions()),
      context.queryClient.ensureQueryData(allCategoriesOptions()),
      context.queryClient.ensureQueryData(homepageSectionsOptions()),
    ]);
  },
  component: Index,
});
