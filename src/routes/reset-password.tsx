import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import ResetPassword from "@/pages/ResetPassword";

export const Route = createFileRoute("/reset-password")({
  head: () => routeHead("पासवर्ड परिवर्तन", "RONB Update खाताको पासवर्ड सुरक्षित रूपमा परिवर्तन गर्नुहोस्।"),
  component: ResetPassword,
});
