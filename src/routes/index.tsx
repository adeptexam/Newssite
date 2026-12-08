import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{title:"RONB Update — नेपाली समाचार र अपडेट"},{name:"description",content:"नेपाल र विश्वका ताजा समाचार, राजनीति, समाज र खेलकुदका अपडेट।"},{property:"og:title",content:"RONB Update — नेपाली समाचार र अपडेट"},{property:"og:description",content:"नेपाल र विश्वका ताजा समाचार, राजनीति, समाज र खेलकुदका अपडेट।"},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary_large_image"}] }),
  component: Index,
});
