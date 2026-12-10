import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, CalendarDays, House, ArrowRight } from "lucide-react";
import { pageHead } from "@/lib/metadata";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/how-it-works")({
  head: () =>
    pageHead(
      "How SHIFTO works",
      "Choose a home service, find a convenient time, and let a professional take care of the rest.",
    ),
  component: HowItWorks,
});
function HowItWorks() {
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="section-kicker">LESS EFFORT. MORE LIVING.</div>
          <h1>A little help. In three simple steps.</h1>
          <p>Finding care for your home should feel just as easy as coming home.</p>
        </div>
      </section>
      <section className="section">
        <div className="container steps">
          {[
            {
              Icon: Search,
              title: "1. Choose your service",
              text: "Explore our household services and review exactly what’s included.",
            },
            {
              Icon: CalendarDays,
              title: "2. Make it fit your day",
              text: "Select an available date and time, and share your address and requirements.",
            },
            {
              Icon: House,
              title: "3. Enjoy a cared-for home",
              text: "Once confirmed, your assigned professional handles the task. Track the visit from your account.",
            },
          ].map((s) => (
            <div key={s.title}>
              <span className="step-icon">
                <s.Icon />
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section how-section">
        <div className="container faq">
          <div className="center-heading">
            <h2>A few things you might be wondering.</h2>
          </div>
          {[
            {
              q: "Where are services available?",
              a: "SHIFTO is being prepared for households in Hyderabad. Address-level availability will be checked by the booking service.",
            },
            {
              q: "Are the starting prices final?",
              a: "The catalog currently shows illustrative estimates. The final price depends on the task, required materials, and your confirmed service scope.",
            },
            {
              q: "Can I cancel a booking?",
              a: "Once online booking is connected, you can request cancellation from My bookings. Applicable cancellation conditions will be provided with your confirmed booking.",
            },
            {
              q: "What should I prepare before a visit?",
              a: "Provide access to the work area and share special requirements in your booking instructions. Cooking assistance uses your household ingredients.",
            },
          ].map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
          <div className="mt-8 text-center">
            <Button asChild>
              <Link to="/services">
                Find your service <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
