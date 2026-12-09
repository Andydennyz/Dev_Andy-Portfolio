# Docker

This project uses TanStack Start SSR and server-side authentication. The Docker
setup keeps SSR running in Node behind Nginx; Nginx serves built assets and
reverse-proxies application requests to the SSR server.

Cloudflare Pages does not run Docker containers. Use this Compose setup on a
container host. The regular `npm run build` remains configured for the existing
Cloudflare Worker deployment.

## Run locally

1. Make sure `.env` contains `VITE_CONVEX_URL` with the public URL of your
   Convex deployment. The app also needs its Hercules OIDC settings at runtime.
   `VITE_CONVEX_URL` is included in the client build, so it must be provided
   when building the image.
2. Build and start the containers:

   ```sh
   docker compose up --build
   ```

3. Open [http://localhost:8080](http://localhost:8080).
4. Stop the containers with `docker compose down`.

The Nginx container is the public entry point. The Node SSR service is only
reachable on the Compose network.