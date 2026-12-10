import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, ArrowRight } from "lucide-react";
import { z } from "zod";
import { zodValidator } from "@tanstack/zod-adapter";
import { Button } from "@/components/ui/button";
import { services } from "@/data/services";
import { ServiceCard } from "@/components/shifto/service-card";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/services")({
  validateSearch: zodValidator(z.object({ q: z.string().optional() })),
  head: () =>
    pageHead(
      "Household services",
      "Explore home cleaning, cooking assistance, laundry, plumbing and carpentry in Hyderabad.",
    ),
  component: Services,
});
function Services() {
  const { q } = Route.useSearch();
  const [query, setQuery] = useState(q ?? "");
  const [category, setCategory] = useState("all");
  const filtered = services.filter(
    (s) =>
      (category === "all" || category === s.id) &&
      `${s.name} ${s.description}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <ArrowRight size={12} />
            Services
          </div>
          <div className="section-kicker">A HELPING HAND, FOR EVERY HOME</div>
          <h1>Good help. Right at home.</h1>
          <p>Find the right professional for the little jobs and the big to-do lists.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="catalog-toolbar">
            <div className="search-box">
              <Search size={18} />
              <input
                aria-label="Search all services"
                placeholder="Search for a service…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="filter-chips">
            <Button
              variant="outline"
              className={category === "all" ? "selected" : ""}
              onClick={() => setCategory("all")}
            >
              All services
            </Button>
            {services.map((s) => (
              <Button
                key={s.id}
                variant="outline"
                className={category === s.id ? "selected" : ""}
                onClick={() => setCategory(s.id)}
              >
                {s.name}
              </Button>
            ))}
          </div>
          {filtered.length ? (
            <div className="services-grid catalog-grid">
              {filtered.map((s) => (
                <ServiceCard key={s.id} service={s} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Search />
              <h3>No services found</h3>
              <p>Try another search, or explore all our services.</p>
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
          <p className="catalog-note">
            Illustrative starting prices only. Online availability and final estimates require the
            booking service.
          </p>
        </div>
      </section>
    </>
  );
}
