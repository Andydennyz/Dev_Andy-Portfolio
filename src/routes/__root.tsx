import { useEffect } from "react";
import type { QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useLocation,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ConvexQueryClient } from "@convex-dev/react-query";
import type { ConvexReactClient } from "convex/react";
import { getAuthAction, getIdTokenAction } from "@usehercules/auth-tanstack";
import type { ClientUserInfo, NoUserInfo } from "@usehercules/auth-tanstack";
import ConvexAppProvider from "@/components/providers/convex.tsx";
import RouteError from "@/components/route-error.tsx";
import Backdrop from "@/components/site/backdrop.tsx";
import SiteFooter from "@/components/site/site-footer.tsx";
import SiteHeader from "@/components/site/site-header.tsx";
import { buttonVariants } from "@/components/ui/button.tsx";
import { Toaster } from "@/components/ui/sonner.tsx";
import { TooltipProvider } from "@/components/ui/tooltip.tsx";
import { useAuthErrorToast } from "@/hooks/use-auth-error-toast.ts";
import { site } from "@/lib/site.ts";
import appCss from "@/index.css?url";

// Hercules serves Google Fonts from the app's own origin. The path takes the
// same query as https://fonts.googleapis.com/css2.
const FONTS_HREF =
  "/_hercules/font/css2?family=Space+Grotesk:wght@300..700&family=JetBrains+Mono:wght@400..700&family=Instrument+Serif:ital@0;1&display=swap";

// The client reuses one session snapshot across navigations (`getAuthAction`
// is a round trip) until it is a minute old or the tab was hidden.
const CLIENT_AUTH_TTL_MS = 60_000;

let clientAuth:
  | { promise: Promise<ClientUserInfo | NoUserInfo>; fetchedAt: number }
  | undefined;
let clearsOnHide = false;

function getClientAuth(): Promise<ClientUserInfo | NoUserInfo> {
  if (!clearsOnHide) {
    clearsOnHide = true;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") clientAuth = undefined;
    });
  }
  const now = Date.now();
  if (
    clientAuth === undefined ||
    now - clientAuth.fetchedAt > CLIENT_AUTH_TTL_MS
  ) {
    const promise = getAuthAction().catch((error: unknown) => {
      // Don't cache a rejection: let the next navigation retry.
      if (clientAuth?.promise === promise) clientAuth = undefined;
      throw error;
    });
    clientAuth = { promise, fetchedAt: now };
  }
  return clientAuth.promise;
}

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
  convexClient: ConvexReactClient;
  convexQueryClient: ConvexQueryClient;
}>()({
  // During SSR the ID token authenticates the server Convex client; only the
  // sanitized session reaches the browser.
  beforeLoad: async (ctx) => {
    const serverHttpClient = ctx.context.convexQueryClient.serverHttpClient;
    if (serverHttpClient) {
      const [auth, idToken] = await Promise.all([
        getAuthAction(),
        getIdTokenAction(),
      ]);
      if (idToken) {
        serverHttpClient.setAuth(idToken);
      }
      return { auth };
    }
    return { auth: await getClientAuth() };
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { name: "theme-color", content: "#0d0b14" },
      { title: site.name },
      { name: "description", content: site.tagline },
      { property: "og:title", content: site.name },
      { property: "og:description", content: site.tagline },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "icon", href: "/favicon.ico" },
      { rel: "stylesheet", href: FONTS_HREF },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  errorComponent: RootRouteError,
  notFoundComponent: NotFound,
  component: RootComponent,
  shellComponent: RootDocument,
});

function RootComponent() {
  const { convexClient, auth = { user: null } } = Route.useRouteContext();
  useAuthErrorToast(auth.user !== null);
  return (
    <ConvexAppProvider client={convexClient} initialAuth={auth}>
      <SiteShell>
        <Outlet />
      </SiteShell>
    </ConvexAppProvider>
  );
}

function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Backdrop />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

// The portfolio is a single dark palette, so there is no theme provider.
function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <TooltipProvider>
          <Toaster theme="dark" />
          {children}
        </TooltipProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootRouteError(props: ErrorComponentProps) {
  return (
    <div className="flex min-h-screen bg-background">
      <RouteError {...props} />
    </div>
  );
}

function NotFound() {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-5">
      <meta name="robots" content="noindex" />
      <div className="space-y-6 text-center">
        <p className="font-mono text-xs tracking-[0.3em] text-primary">
          ERR · 404 · ROUTE_NOT_FOUND
        </p>
        <h1 className="text-6xl font-semibold tracking-tight">Signal lost.</h1>
        <p className="mx-auto max-w-md text-lg text-muted-foreground">
          This page does not exist — or it was never routed here.
        </p>
        <Link to="/" className={buttonVariants({ size: "lg" })}>
          Return home
        </Link>
      </div>
    </div>
  );
}
