import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminStoryAudio from "@/pages/admin/AdminStoryAudio";

export const Route = createFileRoute("/admin/audio")({
  head: () => routeHead("Story Audio", "RONB Update newsroom recorded-voice coverage and queue."),
  component: AdminStoryAudio,
});
