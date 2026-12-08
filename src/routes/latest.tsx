import { createFileRoute } from "@tanstack/react-router";
import LatestPage from "@/pages/LatestPage";

export const Route = createFileRoute("/latest")({
  component: LatestPage,
});
