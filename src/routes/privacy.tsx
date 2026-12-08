import { createFileRoute } from "@tanstack/react-router";
import AboutLike from "@/pages/StaticPage";

export const Route = createFileRoute("/privacy")({
  component: () => <AboutLike slug="privacy" />,
});
