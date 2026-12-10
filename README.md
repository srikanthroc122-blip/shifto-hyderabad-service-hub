# SHIFTO

Professional household services frontend for Hyderabad. Part of **Production-Ready Microservices Deployment on AWS Using Docker, Terraform and CI/CD**.

## Run locally

```sh
bun install
cp .env.example .env.local
bun run dev
```

Set `VITE_API_BASE_URL` to your FastAPI gateway origin and restart development after changing it. The variable is public: never add credentials or server secrets. With no API configured, the website displays its clearly labelled illustrative catalog and refuses sign-in, contact submissions, availability lookup, and bookings. No fake production success is implemented.

```sh
bun run test
bun run build
```

## Architecture

React 19, TypeScript, Tailwind 4, and TanStack Start/Router (the Lovable platform’s routing framework, used instead of React Router). No Cloud database, backend microservices, payment service, or cloud-auth dependency has been added. Backend services belong in your separate repository.

- `src/routes`: customer pages, services, details, booking, auth, and three portals.
- `src/components/shifto`: shared shell, cards, external-session context, dashboards.
- `src/lib/api/client.ts`: the only owner of API paths and request handling.
- `src/data/services.ts`: replaceable, illustrative public catalog. Prices are examples, not business rates. Customer stories are also illustrative.
- `src/assets`: generated photography CDN pointers.
- `src/styles.css`: semantic design tokens and responsive design.

## Proposed external API contract

All JSON endpoints below are relative to `VITE_API_BASE_URL`. Adapt the centralized client to the final FastAPI contract.

| Method    | Path                                               | Purpose                                                    |
| --------- | -------------------------------------------------- | ---------------------------------------------------------- |
| GET       | `/auth/me`                                         | Verified user and server-assigned role                     |
| POST      | `/auth/login`                                      | `{email,password,role}` → `{user,access_token}`            |
| POST      | `/auth/register`                                   | `{name,email,password}` → `{message}`; never auto-signs in |
| POST      | `/auth/logout`                                     | Revoke session                                             |
| GET       | `/services/:id/availability?date=YYYY-MM-DD`       | Array of available time strings                            |
| POST      | `/bookings`                                        | Booking request → created booking with real id/status      |
| GET       | `/bookings`                                        | Customer-owned bookings                                    |
| PATCH     | `/bookings/:id`                                    | Customer cancellation request                              |
| PATCH     | `/users/me`                                        | Update `{name,phone}`                                      |
| GET/PATCH | `/provider/bookings[/:id]`                         | Provider-owned jobs and status changes                     |
| GET/PUT   | `/provider/availability`                           | `{days:string[]}`                                          |
| GET       | `/admin/bookings`                                  | Administrative booking list                                |
| PATCH     | `/admin/bookings/:id/assign`                       | `{provider_id}`                                            |
| GET/PATCH | `/admin/customers[/:id]`, `/admin/providers[/:id]` | People and account status                                  |
| PATCH     | `/admin/services/:id`                              | `{starting_price}`                                         |
| POST      | `/contact`                                         | `{name,email,message}`                                     |

`User`: `{id,name,email,role,phone?}`. `Booking`: `{id,service,date,time,address,status,customer?,provider_id?}`. `Person`: `{id,name,email,status}`. Error responses should use `{detail:string}` and meaningful HTTP status codes.

### Security and integration requirements

The requested role at login is only context: the backend must independently determine role, ownership and allowed actions. Never trust UI role checks, posted prices, or service availability. Store roles separately from profile attributes. Verify booking conflicts and final quotes atomically on the backend.

Set a secure HttpOnly session cookie for `/auth/me` reload restoration. The returned access token is held only in browser memory; production cross-origin integration needs explicit origin CORS with credentials, appropriate cookie SameSite settings, and CSRF protection. Logout cancels queries, revokes the session, and clears cached account data. Session expiry/refresh and any password recovery endpoints remain part of the external auth integration.

Live catalog reads are not wired yet: replace the illustrative catalog with service API query options when the service microservice contract is finalized. Admin estimate updates are submitted to the API but the illustrative catalog does not pretend to read back those updates.

### Deployment and later Docker preparation

The current SSR build targets a Cloudflare-compatible worker through Lovable’s template. Do not assume `.output/server/index.mjs` is a Node server. For an independent AWS Docker deployment, choose and validate a Node-compatible TanStack/Nitro deployment adapter in the separate deployment repository, provide the public API origin at build time, and define your container runtime/health check for that adapter. This frontend does not contain the Python microservices, Terraform, or CI/CD infrastructure yet.

## Verification

API tests cover disconnected authentication and bookings, error propagation, and central endpoint construction. Browser checks cover service search → detail → booking and the honest disconnected-API state, plus mobile navigation. Authenticated bookings and portal mutations require the separately supplied backend and cannot be verified against real accounts before it exists.
