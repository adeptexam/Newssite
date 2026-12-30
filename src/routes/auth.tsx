import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import Auth from "@/pages/Auth";

export const Route = createFileRoute("/auth")({
  head: () => routeHead("लगइन र नयाँ खाता", "RONB Update मा लगइन गर्नुहोस् वा पुष्टि गरिएको पाठक खाता खोल्नुहोस्।"),
  component: Auth,
});
