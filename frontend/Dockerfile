# syntax=docker/dockerfile:1
FROM node:24-alpine AS dependencies
WORKDIR /web
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .

# Legacy target used by docker-compose.dev.yaml only.
FROM dependencies AS dev-builder
RUN npm run build -- --mode development

FROM nginxinc/nginx-unprivileged:stable-alpine AS production
USER root
COPY nginx.dev.conf /etc/nginx/conf.d/default.conf
COPY --from=dev-builder /web/dist/ /usr/share/nginx/html/
USER 101
EXPOSE 80

# Production static files for Apache.
FROM dependencies AS builder
RUN npm run build

FROM scratch AS export
COPY --from=builder /web/dist/ /
