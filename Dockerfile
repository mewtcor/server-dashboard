# Stage 1: Build frontend assets
FROM node:24-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html tsconfig.json tsconfig.app.json tsconfig.node.json tsconfig.server.json vite.config.ts ./
COPY src ./src
COPY server ./server
RUN npm run build

# Stage 2: Minimal production runtime (zero runtime npm deps needed by server/)
FROM node:24-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV API_HOST=0.0.0.0
ENV API_PORT=4100

COPY --from=builder /app/dist ./dist
COPY server ./server
COPY src/lib ./src/lib
COPY src/providers/mockTelemetry.ts ./src/providers/mockTelemetry.ts
COPY src/types ./src/types
COPY config/services.example.json ./config/services.example.json

EXPOSE 4100

HEALTHCHECK --interval=30s --timeout=4s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4100/api/health || exit 1

CMD ["node", "server/index.ts"]
