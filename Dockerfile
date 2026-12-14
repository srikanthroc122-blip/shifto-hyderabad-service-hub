# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Stage 1 — build the static site with Bun
# ---------------------------------------------------------------------------
FROM oven/bun:1 AS build

WORKDIR /app

# Install dependencies first so this layer stays cached until a manifest changes.
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# The public API origin is inlined into the bundle at build time.
# It is a public value only — never pass credentials or server secrets here.
ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# Copy the source (node_modules, .git, .output and .env* are excluded by .dockerignore).
COPY . .

# Produce the static site. Outside a Lovable build the site is emitted to dist/public,
# and the SPA shell is written as _shell.html, so it is promoted to index.html for nginx.
RUN rm -rf dist .output \
 && bun run build \
 && cp dist/public/_shell.html dist/public/index.html

# ---------------------------------------------------------------------------
# Stage 2 — serve the static files with nginx
# ---------------------------------------------------------------------------
FROM nginx:alpine AS production

# SPA-aware server config (client-side routing falls back to index.html).
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Static build output.
COPY --from=build /app/dist/public /usr/share/nginx/html

EXPOSE 80

# Container liveness for AWS ECS / ALB target groups.
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
