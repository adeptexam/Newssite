import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import ProfilePage from "@/pages/ProfilePage";

export const Route = createFileRoute("/profile")({
  head: () => routeHead("मेरो खाता", "RONB Update पाठक खाता र सुरक्षित खोजहरू।"),
  component: () => <ProfilePage />,
});
