import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, MessageCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api/client";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead(
      "Contact SHIFTO",
      "Have a question about household services in Hyderabad? Get in touch with SHIFTO.",
    ),
  component: Contact,
});
function Contact() {
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="section-kicker">WE’RE HERE TO HELP</div>
          <h1>Let’s talk about your home.</h1>
          <p>
            A question, a suggestion, or a little help finding the right service. We’d love to hear
            from you.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container form-layout">
          <form
            className="dashboard-form"
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              setBusy(true);
              setError("");
              try {
                await api.contact({
                  name: String(data.get("name")),
                  email: String(data.get("email")),
                  message: String(data.get("message")),
                });
                setSent(true);
              } catch (err) {
                setError(err instanceof Error ? err.message : "Message could not be sent.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <div className="form-grid">
              <label className="field">
                Your name
                <Input name="name" required placeholder="Full name" />
              </label>
              <label className="field">
                Email address
                <Input name="email" type="email" required placeholder="you@example.com" />
              </label>
              <label className="field full">
                How can we help?
                <Textarea
                  name="message"
                  required
                  placeholder="Tell us a little about what you need…"
                />
              </label>
            </div>
            {error && (
              <p className="notice error" role="alert">
                {error}
              </p>
            )}
            {sent && (
              <p className="notice success" role="status">
                Your message has been received. Thank you for reaching out.
              </p>
            )}
            <Button disabled={busy || sent} type="submit">
              {busy ? "Sending…" : "Send message"}
              <ArrowRight />
            </Button>
          </form>
          <aside>
            <div className="summary-row">
              <MapPin />
              Hyderabad, India
            </div>
            <div className="summary-row">
              <MessageCircle />
              Questions about a booking? Include your booking reference.
            </div>
            <p className="notice">
              Online messages will be available once SHIFTO’s support service is connected.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
