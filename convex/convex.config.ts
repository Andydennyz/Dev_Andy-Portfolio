import { defineApp } from "convex/server";
import { v } from "convex/values";

const app = defineApp({
  env: {
    HERCULES_OIDC_AUTHORITY: v.string(),
    HERCULES_OIDC_CLIENT_ID: v.string(),
    HERCULES_API_KEY: v.string(),
    // A verified sender address (Email tab) used for new-message alerts.
    ALERT_SENDER_EMAIL: v.optional(v.string()),
  },
});

export default app;
