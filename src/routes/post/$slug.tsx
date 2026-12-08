import { createFileRoute } from "@tanstack/react-router";
import PostPage from "@/pages/PostPage";

export const Route = createFileRoute("/post/$slug")({
  component: PostPage,
});
