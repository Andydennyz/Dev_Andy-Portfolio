# Portfolio content manager

Sign in with the portfolio owner's Hercules account and open `/manage`. On
first use, select **Import current content** to copy the existing profile,
projects, experience and skills into Convex. Manager edits publish immediately.
Project details are edited as JSON; create a project before uploading images,
which are stored in Convex.

# Docker

This project uses TanStack Start SSR and server-side authentication. The Docker
setup keeps SSR running in Node behind Nginx; Nginx serves built assets and
reverse-proxies application requests to the SSR server.

Cloudflare Pages does not run Docker containers. Use this Compose setup on a
container host. The regular `npm run build` remains configured for the existing
Cloudflare Worker deployment.

## Run locally

1. Run `npx convex dev` to generate `.env.local` with the public Convex URL.
   The project `.env` should contain the Hercules OIDC settings. `VITE_CONVEX_URL`
   is included in the client build, so it must be provided when building the
   image.
2. Build and start the containers:

   ```sh
   docker compose --env-file .env.local --env-file .env up --build
   ```

3. Open [http://localhost:8081](http://localhost:8081). Set `NGINX_PORT` to
   choose a different host port if needed, for example `NGINX_PORT=8082`.
4. Stop the containers with `docker compose down`.

The Nginx container is the public entry point. The Node SSR service is only
reachable on the Compose network.