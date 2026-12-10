import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/shifto/dashboard";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/provider")({
  head: () =>
    pageHead(
      "Provider portal",
      "Manage assigned SHIFTO jobs, update service status, and set your availability.",
    ),
  component: ProviderDashboard,
});
function ProviderDashboard() {
  return <Dashboard role="provider" />;
}
