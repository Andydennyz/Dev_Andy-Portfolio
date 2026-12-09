import { ConvexError, v } from "convex/values";
import { paginationOptsValidator } from "convex/server";
import { internal } from "./_generated/api";
import { mutation, query, type QueryCtx } from "./_generated/server";
import { RATE_LIMITS, validateContact } from "./shared/contact";
import { isOwnerEmail } from "./shared/owner";

/** Public: anyone can send a message from the contact form. */
export const send = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    topic: v.string(),
    body: v.string(),
    // Honeypot: hidden from humans, bots tend to fill it.
    website: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Pretend success so bots do not learn they were caught.
    if (args.website && args.website.trim() !== "") return null;

    const error = validateContact(args);
    if (error) {
      throw new ConvexError({ code: "BAD_REQUEST", message: error });
    }

    const email = args.email.trim().toLowerCase();
    const since = new Date(Date.now() - RATE_LIMITS.windowMs).toISOString();

    const recentFromSender = await ctx.db
      .query("messages")
      .withIndex("by_email_and_createdAt", (q) =>
        q.eq("email", email).gte("createdAt", since),
      )
      .take(RATE_LIMITS.perSender);
    if (recentFromSender.length >= RATE_LIMITS.perSender) {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: "You've sent a few messages already. Please try again in an hour.",
      });
    }

    const recentOverall = await ctx.db
      .query("messages")
      .withIndex("by_createdAt", (q) => q.gte("createdAt", since))
      .take(RATE_LIMITS.global);
    if (recentOverall.length >= RATE_LIMITS.global) {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: "The inbox is busy right now. Please email me directly instead.",
      });
    }

    const message = {
      name: args.name.trim(),
      email,
      topic: args.topic,
      body: args.body.trim(),
      createdAt: new Date().toISOString(),
      read: false,
    };
    await ctx.db.insert("messages", message);
    await ctx.scheduler.runAfter(0, internal.emails.sendMessageAlert, {
      name: message.name,
      email: message.email,
      topic: message.topic,
      body: message.body,
    });
    return null;
  },
});

/** True only for the portfolio owner's signed-in account. */
async function isOwner(ctx: QueryCtx): Promise<boolean> {
  const identity = await ctx.auth.getUserIdentity();
  return identity !== null && isOwnerEmail(identity.email);
}

async function requireOwner(ctx: QueryCtx): Promise<void> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new ConvexError({ code: "UNAUTHENTICATED", message: "Please sign in." });
  }
  if (!isOwnerEmail(identity.email)) {
    throw new ConvexError({ code: "FORBIDDEN", message: "This inbox is private." });
  }
}

/** Whether the signed-in user may open the inbox. */
export const canViewInbox = query({
  args: {},
  handler: async (ctx) => await isOwner(ctx),
});

/** Owner only: newest messages first. Returns an empty page for anyone else. */
export const list = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    if (!(await isOwner(ctx))) {
      return { page: [], isDone: true, continueCursor: "" };
    }
    return await ctx.db
      .query("messages")
      .withIndex("by_createdAt")
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

export const setRead = mutation({
  args: { id: v.id("messages"), read: v.boolean() },
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    const message = await ctx.db.get("messages", args.id);
    if (!message) {
      throw new ConvexError({ code: "NOT_FOUND", message: "Message not found." });
    }
    await ctx.db.patch("messages", args.id, { read: args.read });
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("messages") },
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    const message = await ctx.db.get("messages", args.id);
    if (!message) return null;
    await ctx.db.delete("messages", args.id);
    return null;
  },
});
