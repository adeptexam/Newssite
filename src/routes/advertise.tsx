import { createFileRoute } from "@tanstack/react-router";
import AboutLike from "@/pages/StaticPage";

export const Route = createFileRoute("/advertise")({
  component: () => <AboutLike slug="advertise" />,
});
