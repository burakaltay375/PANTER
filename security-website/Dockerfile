FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS builder
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_PANTER_API_URL
ENV NEXT_PUBLIC_PANTER_API_URL=${NEXT_PUBLIC_PANTER_API_URL}
RUN test -n "$NEXT_PUBLIC_PANTER_API_URL" && npm run build

FROM node:22-bookworm-slim AS runner
ENV NODE_ENV=production \
    PORT=3000
WORKDIR /app
RUN groupadd --system --gid 1001 nodejs \
    && useradd --system --uid 1001 --gid nodejs nextjs
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["sh", "-c", "exec node server.js"]
