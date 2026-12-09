import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    tokenIdentifier: v.string(),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
  }).index("by_token", ["tokenIdentifier"]),

  // Messages sent through the portfolio contact form.
  messages: defineTable({
    name: v.string(),
    email: v.string(),
    topic: v.string(),
    body: v.string(),
    createdAt: v.string(),
    // Older rows have no flag and are treated as unread.
    read: v.optional(v.boolean()),
  })
    .index("by_createdAt", ["createdAt"])
    .index("by_email_and_createdAt", ["email", "createdAt"]),
});
