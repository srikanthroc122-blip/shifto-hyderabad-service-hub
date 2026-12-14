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

### Docker and AWS deployment

`Dockerfile` is a multi-stage build: `oven/bun:1` installs dependencies with `bun install --frozen-lockfile` and runs `bun run build`, then `nginx:alpine` serves the static files from `/usr/share/nginx/html` on port 80. `nginx.conf` routes unknown paths to `index.html` (`try_files $uri $uri/ /index.html;`) so refreshing a subpage does not return a 404.

```sh
docker build --build-arg VITE_API_BASE_URL=https://api.example.com -t shifto-web .
docker run --rm -p 8080:80 shifto-web
```

`VITE_API_BASE_URL` is inlined at build time and must stay public. The container reports health through `GET /healthz`.

To make the build hostable this way, `vite.config.ts` runs TanStack Start in SPA mode (`tanstackStart.spa`) and points nitro's output at `dist/`; outside a Lovable build the static site lands in `dist/public`, and the Dockerfile promotes the prerendered `_shell.html` to `index.html`. This frontend does not contain the Python microservices, Terraform, or CI/CD infrastructure yet.

## Verification

API tests cover disconnected authentication and bookings, error propagation, and central endpoint construction. Browser checks cover service search → detail → booking and the honest disconnected-API state, plus mobile navigation. Authenticated bookings and portal mutations require the separately supplied backend and cannot be verified against real accounts before it exists.
