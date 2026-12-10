import { afterEach, describe, expect, it, vi } from "vitest";
import { api, ApiError, setAccessToken } from "@/lib/api/client";
const input = {
  service_id: "cleaning",
  date: "2026-12-12",
  time: "09:00",
  address: "Hyderabad",
  name: "Test Customer",
  email: "test@example.com",
  phone: "9000000000",
  instructions: "",
};
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  setAccessToken(null);
});
describe("External API safeguards", () => {
  it("never returns a successful booking when the API is not connected", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "");
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    await expect(api.book(input)).rejects.toBeInstanceOf(ApiError);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("never signs a user in with a disconnected API", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "");
    await expect(
      api.login("test@example.com", "example-password", "customer"),
    ).rejects.toBeInstanceOf(ApiError);
  });
  it("propagates rejected booking responses rather than displaying success", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.example.com");
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ detail: "Slot unavailable" }), { status: 409 }),
        ),
    );
    await expect(api.book(input)).rejects.toMatchObject({ status: 409 });
  });
  it("submits booking requests to the configured API without sample prices", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.example.com/");
    const fetcher = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ id: "b-1", status: "pending" }), { status: 201 }),
      );
    vi.stubGlobal("fetch", fetcher);
    await api.book(input);
    expect(fetcher).toHaveBeenCalledWith(
      "https://api.example.com/bookings",
      expect.objectContaining({
        body: JSON.stringify(input),
        method: "POST",
        credentials: "include",
      }),
    );
  });
});
