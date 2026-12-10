import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ArrowRight } from "lucide-react";
import { heroImage } from "@/data/services";
import { pageHead } from "@/lib/metadata";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      ...pageHead(
        "About SHIFTO",
        "We’re bringing thoughtful professional household help to homes across Hyderabad.",
      ).meta,
      { property: "og:image", content: heroImage },
      { name: "twitter:image", content: heroImage },
    ],
  }),
  component: About,
});
function About() {
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="section-kicker">HELLO, WE’RE SHIFTO</div>
          <h1>
            A little help at home.
            <br />A little more time for life.
          </h1>
          <p>We’re building a simpler way to find professional household care in Hyderabad.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="why-grid">
            <img className="why-image" src={heroImage} alt="A welcoming, well-cared-for home" />
            <div className="why-copy">
              <h2>
                Home is for living.
                <br />
                Not just a to-do list.
              </h2>
              <p>
                Between work, family, and everything in between, everyday tasks can add up. SHIFTO
                brings cleaning, cooking, laundry, plumbing, and carpentry together in one place.
              </p>
              <p>
                Our goal is simple: thoughtful service, clear expectations, and more room in your
                day for the things that matter.
              </p>
              <div className="why-points">
                <div className="why-point">
                  <Check />
                  People-first care
                </div>
                <div className="why-point">
                  <Check />
                  One place for home help
                </div>
              </div>
              <Button asChild>
                <Link to="/services">
                  Explore our services <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
          <div className="about-values">
            {[
              {
                title: "Care comes first",
                text: "Every home is personal. Respect for your space and your needs is at the heart of the experience.",
              },
              {
                title: "Keep things clear",
                text: "Know what’s included, share what you need, and review your estimate before committing.",
              },
              {
                title: "Make everyday easier",
                text: "Flexible help for real routines, giving you a little less to do and a little more to enjoy.",
              },
            ].map((v) => (
              <div key={v.title}>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
