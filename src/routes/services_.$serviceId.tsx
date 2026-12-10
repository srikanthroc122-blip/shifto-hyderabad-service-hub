import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, Check, Clock3, ShieldCheck, MapPin } from "lucide-react";
import { services, formatPrice } from "@/data/services";
import { pageHead } from "@/lib/metadata";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/services_/$serviceId")({
  loader: ({ params }) => {
    const service = services.find((s) => s.id === params.serviceId);
    if (!service) throw notFound();
    return service;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return pageHead("Service unavailable", "This service could not be found.");
    const head = pageHead(loaderData.name, loaderData.description);
    return {
      meta: [
        ...head.meta,
        { property: "og:image", content: loaderData.image },
        { name: "twitter:image", content: loaderData.image },
      ],
    };
  },
  component: ServiceDetail,
});
function ServiceDetail() {
  const s = Route.useLoaderData();
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/services">Services</Link>
            <ArrowRight size={12} />
            {s.name}
          </div>
          <h1>{s.name}</h1>
          <p>{s.short}</p>
        </div>
      </section>
      <section className="section">
        <div className="container detail-grid">
          <div className="detail-copy">
            <img className="detail-image" src={s.image} alt={s.name} />
            <h2>A little help goes a long way.</h2>
            <p>{s.description}</p>
            <h2>What’s included</h2>
            <ul className="included-list">
              {s.includes.map((i) => (
                <li key={i}>
                  <Check />
                  {i}
                </li>
              ))}
            </ul>
            <h2>Before your visit</h2>
            <p>
              Please make sure the work area is accessible. Share any specific requirements when
              booking. Materials, replacement parts, and extra work are quoted separately before
              work begins.
            </p>
          </div>
          <aside className="booking-summary">
            <div className="section-kicker">YOUR HOME, IN GOOD HANDS</div>
            <h3>{s.name}</h3>
            <div className="summary-price">
              {formatPrice(s.price)} <small>starting estimate</small>
            </div>
            <div className="summary-row">
              <Clock3 />
              {s.duration}
            </div>
            <div className="summary-row">
              <MapPin />
              Hyderabad
            </div>
            <div className="summary-row">
              <ShieldCheck />
              Professional household care
            </div>
            <Button asChild>
              <Link to="/booking" search={{ service: s.id }}>
                Book now <ArrowRight />
              </Link>
            </Button>
            <p>
              Illustrative estimate. Final price and available times are confirmed by the booking
              service. No payment is collected here.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
