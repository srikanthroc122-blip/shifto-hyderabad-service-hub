export class ApiError extends Error {
  constructor(
    message: string,
    public status = 0,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
export function apiBaseUrl() {
  return (import.meta.env["VITE_API_BASE_URL"] as string | undefined)?.replace(/\/$/, "") ?? "";
}
let accessToken: string | null = null;
export function setAccessToken(token: string | null) {
  accessToken = token;
}
export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const base = apiBaseUrl();
  if (!base)
    throw new ApiError("Online services are not connected yet. No request has been submitted.");
  const headers = new Headers(options.headers);
  if (options.body) headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  const response = await fetch(`${base}${path}`, { ...options, headers, credentials: "include" });
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const detail =
      body && typeof body === "object" && "detail" in body && typeof body.detail === "string"
        ? body.detail
        : "We couldn’t complete your request. Please try again.";
    throw new ApiError(detail, response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
export interface User {
  id: string;
  name: string;
  email: string;
  role: "customer" | "provider" | "admin";
  phone?: string;
}
export interface Booking {
  id: string;
  service: string;
  date: string;
  time: string;
  address: string;
  status: string;
  customer?: string;
  provider_id?: string;
}
export interface Person {
  id: string;
  name: string;
  email: string;
  status: string;
}
export interface BookingInput {
  service_id: string;
  date: string;
  time: string;
  address: string;
  name: string;
  email: string;
  phone: string;
  instructions: string;
}
export const api = {
  me: () => request<User>("/auth/me"),
  login: (email: string, password: string, role: User["role"]) =>
    request<{ user: User; access_token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, role }),
    }),
  register: (name: string, email: string, password: string) =>
    request<{ message: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  logout: () => request<void>("/auth/logout", { method: "POST" }),
  book: (data: BookingInput) =>
    request<Booking>("/bookings", { method: "POST", body: JSON.stringify(data) }),
  slots: (service: string, date: string) =>
    request<string[]>(
      `/services/${encodeURIComponent(service)}/availability?date=${encodeURIComponent(date)}`,
    ),
  bookings: (role: User["role"]) =>
    request<Booking[]>(role === "customer" ? "/bookings" : `/${role}/bookings`),
  updateBooking: (id: string, status: string, role: User["role"]) =>
    request<Booking>(
      `${role === "customer" ? "" : `/${role}`}/bookings/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify({ status }) },
    ),
  profile: (data: { name: string; phone: string }) =>
    request<User>("/users/me", { method: "PATCH", body: JSON.stringify(data) }),
  availability: (days: string[]) =>
    request<void>("/provider/availability", { method: "PUT", body: JSON.stringify({ days }) }),
  people: (kind: "customers" | "providers") => request<Person[]>(`/admin/${kind}`),
  updatePerson: (kind: "customers" | "providers", id: string, status: string) =>
    request<Person>(`/admin/${kind}/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  getAvailability: () => request<{ days: string[] }>("/provider/availability"),
  assign: (id: string, provider_id: string) =>
    request<Booking>(`/admin/bookings/${encodeURIComponent(id)}/assign`, {
      method: "PATCH",
      body: JSON.stringify({ provider_id }),
    }),
  contact: (data: { name: string; email: string; message: string }) =>
    request<void>("/contact", { method: "POST", body: JSON.stringify(data) }),
  updateService: (id: string, price: number) =>
    request<void>(`/admin/services/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ starting_price: price }),
    }),
};
