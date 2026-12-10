import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/shifto/dashboard";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/admin")({
  head: () =>
    pageHead(
      "Admin portal",
      "SHIFTO administration for bookings, providers, customers and services.",
    ),
  component: AdminDashboard,
});
function AdminDashboard() {
  return <Dashboard role="admin" />;
}
