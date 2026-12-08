import { createFileRoute } from "@tanstack/react-router";
import AboutLike from "@/pages/StaticPage";

export const Route = createFileRoute("/terms")({
  component: () => <AboutLike slug="terms" />,
});
