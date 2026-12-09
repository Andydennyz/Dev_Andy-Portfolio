# syntax=docker/dockerfile:1.7
FROM node:22-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm,sharing=locked npm ci --no-audit --no-fund --prefer-offline

FROM dependencies AS build
ARG VITE_CONVEX_URL
ENV VITE_CONVEX_URL=${VITE_CONVEX_URL}
COPY . .
RUN npm run build:docker && npm prune --omit=dev

FROM node:22-alpine AS app
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3001

COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist-docker/server/ ./dist-docker/server/
COPY docker/server.mjs ./docker/server.mjs

EXPOSE 3001
CMD ["node", "docker/server.mjs"]

FROM nginx:alpine AS nginx
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist-docker/client/ /usr/share/nginx/html/

EXPOSE 80
