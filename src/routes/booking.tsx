import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { zodValidator } from "@tanstack/zod-adapter";
import { ArrowRight, Clock3, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { services, formatPrice } from "@/data/services";
import { api, type Booking } from "@/lib/api/client";
import { useAuth } from "@/components/shifto/auth-context";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/booking")({
  validateSearch: zodValidator(z.object({ service: z.string().optional() })),
  head: () =>
    pageHead(
      "Book a home service",
      "Choose your service, preferred date, address and contact details for your SHIFTO booking.",
    ),
  component: BookingPage,
});
function BookingPage() {
  const search = Route.useSearch();
  const { user } = useAuth();
  const [serviceId, setServiceId] = useState(
    search.service && services.some((s) => s.id === search.service) ? search.service : "cleaning",
  );
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [time, setTime] = useState("");
  const [slotError, setSlotError] = useState("");
  const [slotLoading, setSlotLoading] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const service = services.find((s) => s.id === serviceId) ?? services[0];
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  useEffect(() => {
    setTime("");
    setSlots([]);
    setSlotError("");
    if (!date) return;
    let active = true;
    setSlotLoading(true);
    api
      .slots(serviceId, date)
      .then((s) => {
        if (active) setSlots(s);
      })
      .catch((e) => {
        if (active) setSlotError(e instanceof Error ? e.message : "Unable to load times.");
      })
      .finally(() => {
        if (active) setSlotLoading(false);
      });
    return () => {
      active = false;
    };
  }, [serviceId, date]);
  if (!service) return null;
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="section-kicker">MAKE ROOM FOR A BETTER DAY</div>
          <h1>
            {booking ? "Your booking request is received." : "Let’s take that off your list."}
          </h1>
          <p>
            {booking
              ? "You can follow the latest status from your account."
              : "Tell us what your home needs. We’ll take care of the details."}
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          {booking ? (
            <div className="empty-state">
              <CheckCircle2 />
              <h3>Booking {booking.id}</h3>
              <p>
                {booking.service} · {booking.date} · {booking.time}
                <br />
                Status: {booking.status}
              </p>
              <Button asChild>
                <Link to="/dashboard">
                  View my bookings <ArrowRight />
                </Link>
              </Button>
            </div>
          ) : (
            <div className="form-layout">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setError("");
                  if (!user) {
                    setError("Please sign in before submitting a booking.");
                    return;
                  }
                  if (!time) {
                    setError("Choose a confirmed available time before booking.");
                    return;
                  }
                  const data = new FormData(e.currentTarget);
                  setBusy(true);
                  try {
                    const result = await api.book({
                      service_id: serviceId,
                      date,
                      time,
                      address: String(data.get("address")),
                      name: String(data.get("name")),
                      email: String(data.get("email")),
                      phone: String(data.get("phone")),
                      instructions: String(data.get("instructions")),
                    });
                    setBooking(result);
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : "Your booking could not be submitted.",
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <div className="form-section">
                  <h2>1. What can we help with?</h2>
                  <label className="field">
                    Select a service
                    <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                      {services.map((s) => (
                        <option value={s.id} key={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="form-section">
                  <h2>2. Make it fit your day</h2>
                  <div className="form-grid">
                    <label className="field">
                      Choose a date
                      <Input
                        type="date"
                        required
                        min={minDate}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                      />
                    </label>
                    <label className="field">
                      Available time
                      <select
                        aria-label="Available time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        disabled={!slots.length || slotLoading}
                        required
                      >
                        <option value="">
                          {slotLoading ? "Checking availability…" : "Choose a time"}
                        </option>
                        {slots.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {slotError && (
                    <p className="notice" role="status">
                      Available times cannot be loaded. {slotError}
                    </p>
                  )}
                  {date && !slotLoading && !slotError && !slots.length && (
                    <p className="notice">
                      No available times for this date. Please choose another day.
                    </p>
                  )}
                </div>
                <div className="form-section">
                  <h2>3. Where are we heading?</h2>
                  <div className="form-grid">
                    <label className="field full">
                      Full address
                      <Textarea
                        name="address"
                        required
                        placeholder="House / apartment, street, area, Hyderabad, PIN code"
                      />
                    </label>
                    <label className="field">
                      Full name
                      <Input
                        name="name"
                        required
                        defaultValue={user?.name ?? ""}
                        autoComplete="name"
                      />
                    </label>
                    <label className="field">
                      Phone number
                      <Input
                        name="phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        defaultValue={user?.phone ?? ""}
                      />
                    </label>
                    <label className="field full">
                      Email address
                      <Input
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        defaultValue={user?.email ?? ""}
                      />
                    </label>
                    <label className="field full">
                      Anything else we should know?{" "}
                      <span className="text-muted-foreground font-normal">Optional</span>
                      <Textarea
                        name="instructions"
                        placeholder="Specific tasks, access instructions, or anything that helps us prepare…"
                      />
                    </label>
                  </div>
                </div>
                {!user && (
                  <p className="notice">
                    <Link to="/auth" className="text-primary underline">
                      Sign in or create an account
                    </Link>{" "}
                    to submit your booking.
                  </p>
                )}
                {error && (
                  <p className="notice error" role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" disabled={busy || !time}>
                  {busy ? "Submitting…" : "Request booking"}
                  <ArrowRight />
                </Button>
              </form>
              <aside className="booking-summary">
                <div className="section-kicker">YOUR SERVICE AT A GLANCE</div>
                <img className="detail-image" src={service.image} alt={service.name} />
                <h3 className="mt-5">{service.name}</h3>
                <div className="summary-price">
                  {formatPrice(service.price)} <small>starting estimate</small>
                </div>
                <div className="summary-row">
                  <Clock3 />
                  {service.duration}
                </div>
                <div className="summary-row">
                  <ShieldCheck />
                  Professional care for your home
                </div>
                <p>
                  Illustrative price, not a confirmed quote. Online times and booking confirmation
                  come from the booking service.
                </p>
                <p>No payment is collected on this page.</p>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
