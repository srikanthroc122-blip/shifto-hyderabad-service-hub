import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  Search,
  ShieldCheck,
  BadgeCheck,
  Clock3,
  Wallet,
  Star,
  Check,
  CalendarDays,
  House,
  Sparkles,
  HeartHandshake,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ServiceCard } from "@/components/shifto/service-card";
import { services, heroImage } from "@/data/services";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/")({
  head: () => ({
    ...pageHead(
      "Home services, made simple",
      "Discover cleaning, cooking, laundry, plumbing and carpentry services in Hyderabad with SHIFTO.",
    ),
    meta: [
      ...pageHead(
        "Home services, made simple",
        "Discover cleaning, cooking, laundry, plumbing and carpentry services in Hyderabad with SHIFTO.",
      ).meta,
      { property: "og:image", content: heroImage },
      { name: "twitter:image", content: heroImage },
    ],
  }),
  component: Index,
});
export function Stars() {
  return (
    <span className="stars" aria-label="5 stars">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} />
      ))}
    </span>
  );
}
function Index() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  return (
    <>
      <section className="hero">
        <img
          className="hero-photo"
          src={heroImage}
          alt="A SHIFTO cleaning professional caring for a bright, welcoming home"
          fetchPriority="high"
        />
        <div className="container hero-content">
          <div className="hero-copy">
            <div className="eyebrow">
              <span /> A LITTLE HELP. A BETTER EVERYDAY.
            </div>
            <h1>
              Your home, cared for.
              <br />
              <em>Your time, returned.</em>
            </h1>
            <p className="hero-description">
              From a sparkling clean home to a home-cooked meal.
              <br />
              Find the right help, right when you need it.
            </p>
            <form
              className="search-box"
              onSubmit={(e) => {
                e.preventDefault();
                void navigate({ to: "/services", search: { q: search } });
              }}
            >
              <Search size={19} />
              <input
                aria-label="Search services"
                placeholder="What can we help you with?"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Button type="submit">
                Find a service <ArrowRight size={15} />
              </Button>
            </form>
            <p className="search-hint">Popular: Home cleaning · Cooking · Plumbing</p>
            <div className="hero-proof">
              <div className="avatar-stack">
                <span>AK</span>
                <span>PS</span>
                <span>RM</span>
                <span>SN</span>
              </div>
              <div>
                <Stars />
                <p>Thoughtful care. Happier homes.</p>
              </div>
            </div>
          </div>
        </div>
        <div className="hero-note">
          <span>
            <ShieldCheck size={23} />
          </span>
          <div>
            <strong>Good hands. Peace of mind.</strong>
            <small>Professional care for your home</small>
          </div>
        </div>
      </section>
      <section className="trust-band">
        <div className="container trust-inner">
          {[
            {
              icon: BadgeCheck,
              title: "Verified professionals",
              sub: "People you can feel good about",
            },
            { icon: Wallet, title: "Transparent pricing", sub: "Know what you pay for" },
            { icon: Clock3, title: "On your schedule", sub: "Help that fits your day" },
            {
              icon: HeartHandshake,
              title: "Care you can count on",
              sub: "Your home is our priority",
            },
          ].map((item) => (
            <div className="trust-item" key={item.title}>
              <item.icon />
              <div>
                <strong>{item.title}</strong>
                <span>{item.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="section-kicker">A HELPING HAND, FOR EVERY HOME</div>
              <h2>What’s on your to-do list?</h2>
              <p>Everyday essentials, handled by the right professionals.</p>
            </div>
            <Link className="text-link" to="/services">
              Explore all services <ArrowRight size={16} />
            </Link>
          </div>
          <div className="services-grid">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
          <p className="catalog-note">
            Illustrative starting prices. Final pricing and service availability are confirmed when
            online booking is connected.
          </p>
        </div>
      </section>
      <HowSection />
      <section className="section">
        <div className="container why-grid">
          <img
            className="why-image"
            src={heroImage}
            alt="Careful home cleaning in a comfortable living room"
            loading="lazy"
          />
          <div className="why-copy">
            <div className="section-kicker">THE SHIFTO DIFFERENCE</div>
            <h2>
              More than a service.
              <br />A little peace of mind.
            </h2>
            <p>
              We believe a well-cared-for home makes room for a better life. That’s why we’re
              bringing reliable household help closer to you.
            </p>
            <div className="why-points">
              {[
                "Skilled, verified professionals",
                "Clear, upfront estimates",
                "Convenient scheduling",
                "Care in every detail",
              ].map((t) => (
                <div className="why-point" key={t}>
                  <Check />
                  {t}
                </div>
              ))}
            </div>
            <Button variant="outline" asChild>
              <Link to="/about">
                Get to know SHIFTO <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="section testimonials">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="section-kicker">LITTLE MOMENTS. BIG DIFFERENCE.</div>
              <h2>Less to do. More to love.</h2>
              <p>A glimpse of the experience we’re building for you.</p>
            </div>
            <span className="catalog-note">Illustrative customer stories</span>
          </div>
          <div className="testimonials-grid">
            {[
              {
                name: "Ananya K.",
                initials: "AK",
                area: "Gachibowli, Hyderabad",
                quote:
                  "A clean home at the end of a long workday makes all the difference. It’s the little things that give you your evening back.",
              },
              {
                name: "Rahul M.",
                initials: "RM",
                area: "Kondapur, Hyderabad",
                quote:
                  "Having someone take care of the repairs means my weekend can be about family, not a never-ending to-do list.",
              },
              {
                name: "Priya S.",
                initials: "PS",
                area: "Jubilee Hills, Hyderabad",
                quote:
                  "Fresh meals, a tidy kitchen, and more time with the kids. That’s the kind of everyday help our home needs.",
              },
            ].map((t) => (
              <article className="testimonial" key={t.name}>
                <Stars />
                <blockquote>“{t.quote}”</blockquote>
                <div className="testimonial-person">
                  <span className="person-avatar">{t.initials}</span>
                  <div>
                    <strong>{t.name}</strong>
                    <small>{t.area}</small>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="contact-band">
        <div className="container">
          <div>
            <h2>A happier home starts here.</h2>
            <p>Find a helping hand for whatever your day holds.</p>
          </div>
          <div className="flex gap-3">
            <Button asChild>
              <Link to="/services">
                Explore services <ArrowRight />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/contact">Talk to us</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
export function HowSection() {
  return (
    <section className="section how-section">
      <div className="container">
        <div className="center-heading">
          <div className="section-kicker">LESS EFFORT. MORE LIVING.</div>
          <h2>Your home help, in three simple steps.</h2>
          <p>From your to-do list to done. We keep it simple.</p>
        </div>
        <div className="steps">
          {[
            {
              icon: Search,
              title: "Find your service",
              text: "Choose the help your home needs from our range of household services.",
            },
            {
              icon: CalendarDays,
              title: "Pick your perfect time",
              text: "Tell us when and where. Choose a time that works around your life.",
            },
            {
              icon: House,
              title: "Leave the rest to us",
              text: "A skilled professional takes care of your home, so you can focus on you.",
            },
          ].map((step, i) => (
            <div key={step.title}>
              <div className="step-icon">
                <step.icon />
                <span className="step-number">{i + 1}</span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
