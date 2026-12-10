import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  UserRound,
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  Settings2,
  Clock3,
  RefreshCw,
  ShieldCheck,
  ArrowRight,
  Check,
  X,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "./auth-context";
import { api, apiBaseUrl, type User, type Booking } from "@/lib/api/client";
import { services, formatPrice } from "@/data/services";
type Tab =
  | "overview"
  | "upcoming"
  | "history"
  | "profile"
  | "jobs"
  | "availability"
  | "customers"
  | "providers"
  | "services"
  | "bookings";
export function Dashboard({ role }: { role: User["role"] }) {
  const { user, loading, updateUser } = useAuth();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("overview");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [tracked, setTracked] = useState<Booking | null>(null);
  const [days, setDays] = useState<string[]>([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityReady, setAvailabilityReady] = useState(false);
  const allowed = !!user && user.role === role;
  const bookings = useQuery({
    queryKey: ["bookings", user?.id, role],
    queryFn: () => api.bookings(role),
    enabled: allowed && !!apiBaseUrl(),
  });
  const people = useQuery({
    queryKey: ["people", tab, user?.id],
    queryFn: () => api.people(tab === "providers" ? "providers" : "customers"),
    enabled: allowed && role === "admin" && (tab === "customers" || tab === "providers"),
  });
  const providers = useQuery({
    queryKey: ["assignment-providers", user?.id],
    queryFn: () => api.people("providers"),
    enabled: allowed && role === "admin" && tab === "bookings",
  });
  useEffect(() => {
    if (tab !== "availability" || !allowed) return;
    let active = true;
    setAvailabilityLoading(true);
    setAvailabilityReady(false);
    api
      .getAvailability()
      .then((value) => {
        if (active) {
          setDays(value.days);
          setAvailabilityReady(true);
        }
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "Availability could not be loaded.");
      })
      .finally(() => {
        if (active) setAvailabilityLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tab, allowed]);
  useEffect(() => {
    setTracked(null);
    setError("");
    setMessage("");
  }, [tab]);
  const nav =
    role === "customer"
      ? [
          { id: "overview", label: "Overview", icon: LayoutDashboard },
          { id: "upcoming", label: "Upcoming bookings", icon: CalendarDays },
          { id: "history", label: "Previous bookings", icon: Clock3 },
          { id: "profile", label: "My profile", icon: UserRound },
        ]
      : role === "provider"
        ? [
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "jobs", label: "Assigned jobs", icon: BriefcaseBusiness },
            { id: "availability", label: "Availability", icon: CalendarDays },
            { id: "profile", label: "My profile", icon: UserRound },
          ]
        : [
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "bookings", label: "Bookings", icon: CalendarDays },
            { id: "customers", label: "Customers", icon: Users },
            { id: "providers", label: "Providers", icon: BriefcaseBusiness },
            { id: "services", label: "Services", icon: Settings2 },
            { id: "profile", label: "My profile", icon: UserRound },
          ];
  async function perform(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
      setMessage(success);
      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["people"] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "The change could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  const all = bookings.data ?? [];
  const active = all.filter((b) => !["completed", "cancelled", "rejected"].includes(b.status));
  const previous = all.filter((b) => ["completed", "cancelled", "rejected"].includes(b.status));
  const rows = tab === "history" ? previous : tab === "upcoming" ? active : all;
  return (
    <div className="container dashboard-layout">
      <aside className="dashboard-nav">
        <h3>{role === "customer" ? "MY SHIFTO" : `${role.toUpperCase()} PORTAL`}</h3>
        {nav.map((n) => (
          <Button
            key={n.id}
            variant={tab === n.id ? "secondary" : "ghost"}
            onClick={() => setTab(n.id as Tab)}
          >
            <n.icon />
            {n.label}
          </Button>
        ))}
      </aside>
      <section className="dashboard-content">
        <div className="dashboard-title">
          <div>
            <div className="section-kicker">
              {role === "customer" ? "A LITTLE LESS TO DO" : "YOUR WORK, AT A GLANCE"}
            </div>
            <h1>
              {tab === "overview"
                ? user
                  ? `Hello, ${user.name.split(" ")[0]}.`
                  : role === "customer"
                    ? "Your home, organised."
                    : role === "provider"
                      ? "Your next job starts here."
                      : "The SHIFTO control centre."
                : nav.find((n) => n.id === tab)?.label}
            </h1>
            <p>
              {role === "customer"
                ? "Everything for your home, all in one place."
                : role === "provider"
                  ? "Manage your visits and make every service count."
                  : "Manage people, services, and the everyday details."}
            </p>
          </div>
          {role === "customer" && (
            <Button asChild>
              <Link to="/booking">
                Book a service <ArrowRight />
              </Link>
            </Button>
          )}
        </div>
        {loading ? (
          <p className="loading">Checking your account…</p>
        ) : !allowed ? (
          <div className="empty-state">
            <ShieldCheck />
            <h3>
              {user ? "This portal needs a different account." : "Your account is the first step."}
            </h3>
            <p>
              {user
                ? `You’re signed in as a ${user.role}. Please use the matching portal.`
                : `Sign in to your ${role} account to ${role === "customer" ? "view bookings and manage your profile" : role === "provider" ? "manage assigned jobs and availability" : "manage SHIFTO"}.`}
            </p>
            <Button asChild>
              <Link to="/auth" search={{ role }}>
                Sign in as {role} <ArrowRight />
              </Link>
            </Button>
            {!apiBaseUrl() && (
              <p className="catalog-note mt-5">
                Account services are not connected yet. No private or sample account data is shown.
              </p>
            )}
          </div>
        ) : (
          <>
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
            {tab === "profile" ? (
              <form
                className="dashboard-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  void perform(async () => {
                    updateUser(
                      await api.profile({
                        name: String(f.get("name")),
                        phone: String(f.get("phone")),
                      }),
                    );
                  }, "Your profile has been updated.");
                }}
              >
                <label className="field">
                  Display name
                  <Input name="name" required defaultValue={user.name} />
                </label>
                <label className="field">
                  Email address
                  <Input type="email" value={user.email} readOnly />
                </label>
                <label className="field">
                  Phone number
                  <Input name="phone" type="tel" defaultValue={user.phone ?? ""} />
                </label>
                <Button type="submit" disabled={busy}>
                  Save profile <Check />
                </Button>
              </form>
            ) : tab === "availability" ? (
              <form
                className="dashboard-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void perform(() => api.availability(days), "Your availability has been saved.");
                }}
              >
                <p className="text-sm text-muted-foreground">
                  Select the days you’re available for assigned visits.
                </p>
                <div className="availability-days">
                  {[
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                  ].map((day) => (
                    <label key={day}>
                      <input
                        type="checkbox"
                        checked={days.includes(day)}
                        onChange={(e) =>
                          setDays(e.target.checked ? [...days, day] : days.filter((d) => d !== day))
                        }
                      />
                      {day}
                    </label>
                  ))}
                </div>
                <Button type="submit" disabled={busy || availabilityLoading || !availabilityReady}>
                  Save availability <Check />
                </Button>
              </form>
            ) : tab === "customers" || tab === "providers" ? (
              <>
                {people.isLoading ? (
                  <p className="loading">Loading {tab}…</p>
                ) : people.error ? (
                  <LoadError message={people.error.message} retry={() => void people.refetch()} />
                ) : people.data?.length ? (
                  <div className="data-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Status</th>
                          <th>Account</th>
                        </tr>
                      </thead>
                      <tbody>
                        {people.data.map((p) => (
                          <tr key={p.id}>
                            <td>{p.name}</td>
                            <td>{p.email}</td>
                            <td>
                              <span className="status">{p.status}</span>
                            </td>
                            <td>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={busy}
                                onClick={() =>
                                  void perform(
                                    () =>
                                      api.updatePerson(
                                        tab,
                                        p.id,
                                        p.status === "active" ? "suspended" : "active",
                                      ),
                                    "Account status updated.",
                                  )
                                }
                              >
                                {p.status === "active" ? "Suspend" : "Activate"}
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <Empty
                    title={`No ${tab} yet`}
                    text="Accounts will appear here when registered with SHIFTO."
                  />
                )}
              </>
            ) : tab === "services" ? (
              <div className="data-table">
                <table>
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Sample starting price</th>
                      <th>Update estimate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((s) => (
                      <tr key={s.id}>
                        <td>{s.name}</td>
                        <td>{formatPrice(s.price)}</td>
                        <td>
                          <form
                            className="flex gap-2"
                            onSubmit={(e) => {
                              e.preventDefault();
                              const f = new FormData(e.currentTarget);
                              void perform(
                                () => api.updateService(s.id, Number(f.get("price"))),
                                "Service estimate saved. Reload the live catalog to see the current price.",
                              );
                            }}
                          >
                            <Input
                              className="w-24"
                              type="number"
                              name="price"
                              min="0"
                              required
                              defaultValue={s.price}
                              aria-label={`${s.name} starting price`}
                            />
                            <Button type="submit" variant="outline" size="sm" disabled={busy}>
                              Save
                            </Button>
                          </form>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="catalog-note">
                  This display catalog is illustrative. Updates are submitted only to the connected
                  service API.
                </p>
              </div>
            ) : (
              <>
                {tab === "overview" && (
                  <div className="stats-grid">
                    {[
                      {
                        label: role === "provider" ? "Assigned visits" : "Total bookings",
                        value: all.length,
                      },
                      { label: "Upcoming", value: active.length },
                      {
                        label: "Completed",
                        value: all.filter((b) => b.status === "completed").length,
                      },
                      {
                        label: "Cancelled",
                        value: all.filter((b) => b.status === "cancelled").length,
                      },
                    ].map((s) => (
                      <div className="stat" key={s.label}>
                        <p>{s.label}</p>
                        <strong>{bookings.data ? s.value : "—"}</strong>
                      </div>
                    ))}
                  </div>
                )}
                {bookings.isLoading ? (
                  <p className="loading">Loading bookings…</p>
                ) : bookings.error ? (
                  <LoadError
                    message={bookings.error.message}
                    retry={() => void bookings.refetch()}
                  />
                ) : rows.length ? (
                  <div className="data-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Service</th>
                          <th>Date & time</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((b) => (
                          <tr key={b.id}>
                            <td>
                              <strong>{b.service}</strong>
                              <div className="text-xs text-muted-foreground mt-1">{b.id}</div>
                            </td>
                            <td>
                              {b.date}
                              <br />
                              {b.time}
                            </td>
                            <td>
                              <span className="status">{b.status}</span>
                            </td>
                            <td>
                              <div className="flex gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Track booking ${b.id}`}
                                  title="Track booking"
                                  onClick={() => setTracked(b)}
                                >
                                  <Eye />
                                </Button>
                                {role === "customer" &&
                                  !["completed", "cancelled"].includes(b.status) && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      disabled={busy}
                                      onClick={() => {
                                        if (window.confirm("Request cancellation of this booking?"))
                                          void perform(
                                            () => api.updateBooking(b.id, "cancelled", role),
                                            "Cancellation request submitted.",
                                          );
                                      }}
                                    >
                                      Cancel
                                    </Button>
                                  )}
                                {role === "provider" && b.status === "assigned" && (
                                  <>
                                    <Button
                                      size="sm"
                                      disabled={busy}
                                      onClick={() =>
                                        void perform(
                                          () => api.updateBooking(b.id, "accepted", role),
                                          "Job accepted.",
                                        )
                                      }
                                    >
                                      <Check />
                                      Accept
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      disabled={busy}
                                      onClick={() =>
                                        void perform(
                                          () => api.updateBooking(b.id, "rejected", role),
                                          "Job rejected.",
                                        )
                                      }
                                    >
                                      <X />
                                      Reject
                                    </Button>
                                  </>
                                )}
                                {role === "provider" &&
                                  ["accepted", "in_progress"].includes(b.status) && (
                                    <Button
                                      size="sm"
                                      disabled={busy}
                                      onClick={() =>
                                        void perform(
                                          () =>
                                            api.updateBooking(
                                              b.id,
                                              b.status === "accepted" ? "in_progress" : "completed",
                                              role,
                                            ),
                                          "Job status updated.",
                                        )
                                      }
                                    >
                                      {b.status === "accepted" ? "Start visit" : "Complete visit"}
                                    </Button>
                                  )}
                                {role === "admin" && (
                                  <select
                                    aria-label={`Assign provider for ${b.id}`}
                                    className="rounded-md border bg-background px-2"
                                    disabled={busy || !providers.data}
                                    value={b.provider_id ?? ""}
                                    onChange={(e) => {
                                      if (e.target.value)
                                        void perform(
                                          () => api.assign(b.id, e.target.value),
                                          "Provider assigned.",
                                        );
                                    }}
                                  >
                                    <option value="">Assign provider</option>
                                    {providers.data?.map((p) => (
                                      <option value={p.id} key={p.id}>
                                        {p.name}
                                      </option>
                                    ))}
                                  </select>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <Empty
                    title={
                      tab === "history"
                        ? "No previous bookings"
                        : role === "provider"
                          ? "No assigned visits yet"
                          : "A clear calendar, for now."
                    }
                    text={
                      role === "customer"
                        ? "Your confirmed bookings will appear here. Find a service to get started."
                        : "Bookings will appear here when they are created and assigned."
                    }
                  />
                )}
                {providers.error && tab === "bookings" && (
                  <p className="notice error">
                    Providers could not be loaded: {providers.error.message}
                  </p>
                )}
                {tracked && (
                  <div className="notice">
                    <strong>
                      {tracked.service} · {tracked.id}
                    </strong>
                    <p className="mt-2">
                      {tracked.address}
                      <br />
                      {tracked.date} at {tracked.time}
                    </p>
                    <p className="mt-2">
                      Current status: <strong>{tracked.status.replaceAll("_", " ")}</strong>
                    </p>
                    <Button variant="link" size="sm" onClick={() => setTracked(null)}>
                      Close details
                    </Button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}
function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty-state">
      <CalendarDays />
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
function LoadError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="empty-state">
      <RefreshCw />
      <h3>We couldn’t load this right now.</h3>
      <p>{message}</p>
      <Button variant="outline" onClick={retry}>
        <RefreshCw />
        Try again
      </Button>
    </div>
  );
}
