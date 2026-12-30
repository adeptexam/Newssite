import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import PressPage from "@/pages/PressPage";

export const Route = createFileRoute("/press")({
  head: () => routeHead("प्रेस तथा मिडिया", "RONB Update को प्रेस किट: लोगो, मुख्य तथ्य, उद्धरण निर्देशन र मिडिया सम्पर्क।", "website", "/press"),
  component: PressPage,
});
