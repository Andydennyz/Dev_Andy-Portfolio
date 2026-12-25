# Portfolio content manager

Sign in with the portfolio owner's Hercules account and open `/manage`. On
first use, select **Import current content** to copy the existing profile,
projects, experience and skills into Convex. Manager edits publish immediately.
Project details are edited as JSON; create a project before uploading images,
which are stored in Convex.

## Publishing Android app downloads and updates

1. In `/manage`, create or open a project with the **Software** category and
   public or unlisted visibility.
2. For MediaDock, click **Fetch latest GitHub release** to import the latest
   published release from
   [Astrid_Downloader](https://github.com/Andydennyz/Astrid_Downloader).
   The release must have a `vX.Y.Z` tag, exactly one APK asset, and release
   notes containing `version code N`. The site imports the APK, tag version,
   version code, and release notes automatically. Manual APK upload is still
   available as a fallback; its version code must exceed the installed app and
   any currently published release.
3. Configure the Android app's
   `VITE_ANDROID_UPDATE_MANIFEST_URL` to
   `https://dev-andy-portfolio.astrid-downloader.workers.dev/api/updates/<project-slug>`
   (for example, `.../api/updates/mediadock`).

The manifest is generated from the latest published APK and has this shape:

```json
{
  "versionCode": 12,
  "versionName": "1.0.11",
  "downloadUrl": "https://your-website.com/downloads/mediadock/download.apk",
  "releaseNotes": "Improvements and fixes"
}
```

The APK download URL is stable across releases; publishing a newer APK updates
the manifest and what that URL serves. Android updates require a higher
`versionCode` and the same signing key as the installed app. Keep the signing
key private and verify a release APK before uploading it.

# Docker

This project uses TanStack Start SSR and server-side authentication. The Docker
setup keeps SSR running in Node behind Nginx; Nginx serves built assets and
reverse-proxies application requests to the SSR server.

Cloudflare Pages does not run Docker containers. Use this Compose setup on a
container host. The regular `npm run build` remains configured for the existing
Cloudflare Worker deployment.

For the deployed Worker, enable the `nodejs_compat_populate_process_env`
compatibility flag so the auth SDK can read its runtime bindings through
`process.env`. The non-secret Hercules authority and client ID are declared in
`wrangler.jsonc`, so Wrangler deployments keep them in sync. Store
`HERCULES_AUTH_COOKIE_PASSWORD` as a Worker secret, not a plain variable or a
`wrangler.jsonc` value. Create or update it with
`npx wrangler secret put HERCULES_AUTH_COOKIE_PASSWORD` and enter the same value
as in local `.env`; Worker secrets persist across deployments. Other local
`.env` values are not automatically copied to a deployed Worker.

Register each public callback URL in the Hercules OIDC client, but configure
only one `HERCULES_AUTH_REDIRECT_URI` per running app. In the deployed Worker's
settings, set it to
`https://dev-andy-portfolio.astrid-downloader.workers.dev/auth/callback`.
For local HTTP sign-in, register these loopback-IP callbacks in Hercules:
`http://127.0.0.1:3000/auth/callback` for Vite and
`http://127.0.0.1:8081/auth/callback` for Docker. Hercules rejects the
`localhost` hostname for HTTP callbacks. The sign-in route redirects local
`localhost` requests to `127.0.0.1` before starting authentication, keeping
the app session cookie and callback on the same host.
Docker defaults to `http://127.0.0.1:8081/auth/callback`; if you change the
Docker host port, set `DOCKER_HERCULES_AUTH_REDIRECT_URI` to the matching
`127.0.0.1` callback URL when starting Compose. Do not put a comma-separated
list of callbacks in an environment variable.

## Run locally

1. Run `npx convex dev` to generate `.env.local` with the public Convex URL.
   The project `.env` should contain the Hercules OIDC authority and client ID,
   plus `HERCULES_AUTH_COOKIE_PASSWORD` (a randomly generated value of at least
   32 characters). Generate one with
   `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`
   and add it to `.env`; do not commit or share it. `VITE_CONVEX_URL` is
   included in the client build, so it must be provided when building the image.
2. Build and start the containers:

   ```sh
   docker compose --env-file .env.local --env-file .env up --build
   ```

3. Open [http://127.0.0.1:8081](http://127.0.0.1:8081). Set `NGINX_PORT` to
   choose a different host port if needed, for example `NGINX_PORT=8082`.
4. Stop the containers with `docker compose down`.

The Nginx container is the public entry point. The Node SSR (Server Side Render) service is only
reachable on the Compose network.
