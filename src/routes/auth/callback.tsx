import { handleCallbackRoute } from "@usehercules/auth-tanstack";
import { createFileRoute } from "@tanstack/react-router";
import { isOwnerEmail } from "@/convex/shared/owner.ts";
import { syncCurrentUser } from "@/lib/sync-current-user.ts";

export const Route = createFileRoute("/auth/callback")({
  server: {
    handlers: {
      GET: handleCallbackRoute({
        onSuccess: async ({ idToken, claims }) => {
          const email =
            typeof claims?.email === "string" ? claims.email : undefined;
          if (!isOwnerEmail(email) || claims?.email_verified !== true) {
            throw new Error("Only the verified portfolio owner can sign in.");
          }
          await syncCurrentUser(idToken);
        },
      }),
      ANY: () =>
        new Response(null, { status: 405, headers: { allow: "GET, HEAD" } }),
    },
  },
});
