FROM oven/bun:1 AS base

WORKDIR /app

# Install dependencies
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Dev — no source copy, mounted as volume
FROM base AS dev
COPY prisma ./prisma
EXPOSE 5000
CMD ["sh", "-c", "bunx prisma generate && bun --hot server/index.ts"]

# Prod — copy source and build
FROM base AS prod
COPY . .
RUN bunx prisma generate
EXPOSE 5000
CMD ["sh", "-c", "bunx prisma migrate deploy && bun server/index.ts"]
