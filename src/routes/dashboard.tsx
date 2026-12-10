import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/shifto/dashboard";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/dashboard")({
  head: () =>
    pageHead(
      "Your home dashboard",
      "Manage your SHIFTO profile, upcoming services, past bookings and booking status.",
    ),
  component: CustomerDashboard,
});
function CustomerDashboard() {
  return <Dashboard role="customer" />;
}
