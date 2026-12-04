FROM oven/bun:1.4.4-alpine AS builder

WORKDIR /app

ARG NEXT_PUBLIC_API_BASE=/api/v1
ENV NEXT_PUBLIC_API_BASE=${NEXT_PUBLIC_API_BASE}

# BACKEND_URL for Next.js rewrites — must be set at build time for standalone mode
ARG BACKEND_URL=http://localhost:8080
ENV BACKEND_URL=${BACKEND_URL}

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .

RUN bun run build

# 运行镜像
FROM node:22-alpine

WORKDIR /app

# 运行时只执行 Next standalone server，不需要镜像内置的 npm/npx。
# 删除它们可避免扫描到与运行无关的 npm 自带依赖漏洞。
RUN apk add --no-cache curl \
    && rm -rf /usr/local/lib/node_modules/npm \
    /usr/local/bin/npm \
    /usr/local/bin/npx

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000

ENV HOSTNAME=0.0.0.0
ENV PORT=3000

CMD ["node", "server.js"]
