import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { zodValidator } from "@tanstack/zod-adapter";
import { useAuth } from "@/components/shifto/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, type User } from "@/lib/api/client";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/auth")({
  validateSearch: zodValidator(
    z.object({ role: z.enum(["customer", "provider", "admin"]).optional() }),
  ),
  head: () =>
    pageHead(
      "Your SHIFTO account",
      "Sign in or create a customer account to manage your SHIFTO home services.",
    ),
  component: Auth,
});
function Auth() {
  const search = Route.useSearch();
  const role: User["role"] = search.role ?? "customer";
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const destination =
    role === "admin" ? "/admin" : role === "provider" ? "/provider" : "/dashboard";
  return (
    <section className="auth-page">
      <div className="auth-panel">
        <span className="service-icon">
          <ShieldCheck size={23} />
        </span>
        <div className="section-kicker mt-4">
          {role === "customer" ? "YOUR HOME, YOUR ACCOUNT" : `${role.toUpperCase()} PORTAL`}
        </div>
        <h1>
          {user
            ? "You’re signed in"
            : register
              ? "Make yourself at home."
              : "Good to see you again."}
        </h1>
        <p>
          {user
            ? `Welcome, ${user.name}.`
            : register
              ? "Create an account for a little less to do."
              : `Sign in to your ${role === "customer" ? "SHIFTO" : role} account.`}
        </p>
        {user ? (
          <Button asChild>
            <Link
              to={
                user.role === "admin"
                  ? "/admin"
                  : user.role === "provider"
                    ? "/provider"
                    : "/dashboard"
              }
            >
              Go to my account <ArrowRight />
            </Link>
          </Button>
        ) : (
          <>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                setBusy(true);
                setError("");
                setMessage("");
                try {
                  if (register) {
                    const result = await api.register(
                      String(data.get("name")),
                      String(data.get("email")),
                      String(data.get("password")),
                    );
                    setMessage(
                      result.message || "Registration received. Check your email for next steps.",
                    );
                  } else {
                    await login(String(data.get("email")), String(data.get("password")), role);
                    await navigate({ to: destination });
                  }
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Sign-in could not be completed.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              {register && (
                <label className="field">
                  Full name
                  <Input name="name" autoComplete="name" required placeholder="Your full name" />
                </label>
              )}
              <label className="field">
                Email address
                <Input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                />
              </label>
              <label className="field">
                Password
                <Input
                  name="password"
                  type="password"
                  autoComplete={register ? "new-password" : "current-password"}
                  minLength={8}
                  required
                  placeholder="Enter your password"
                />
              </label>
              {error && (
                <p className="notice error" role="alert">
                  {error}
                </p>
              )}
              {message && (
                <p className="notice success" role="status">
                  {message}
                </p>
              )}
              <Button type="submit" disabled={busy}>
                {busy ? "Please wait…" : register ? "Create account" : "Log in"}
                <ArrowRight />
              </Button>
            </form>
            {role === "customer" && (
              <div className="switch-auth">
                {register ? "Already have an account?" : "New to SHIFTO?"}
                <Button
                  variant="link"
                  onClick={() => {
                    setRegister(!register);
                    setError("");
                    setMessage("");
                  }}
                >
                  {register ? "Log in" : "Create an account"}
                </Button>
              </div>
            )}
            <p className="notice">
              Account access will be available when SHIFTO’s sign-in service is connected.
            </p>
          </>
        )}
        <div className="portal-links">
          <Link to="/auth" search={{ role: "customer" }}>
            Customer
          </Link>
          <Link to="/auth" search={{ role: "provider" }}>
            Provider
          </Link>
          <Link to="/auth" search={{ role: "admin" }}>
            Admin
          </Link>
        </div>
      </div>
    </section>
  );
}
