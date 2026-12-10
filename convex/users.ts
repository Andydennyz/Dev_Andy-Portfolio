import { ConvexError } from "convex/values";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import schema from "./schema";
import { isOwnerIdentity } from "./shared/owner";

export const updateCurrentUser = mutation({
  args: {},
  returns: v.id("users"),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError({
        code: "UNAUTHENTICATED",
        message: "User not logged in",
      });
    }
    if (!isOwnerIdentity(identity)) {
      throw new ConvexError({
        code: "FORBIDDEN",
        message: "Only the portfolio owner can access this account.",
      });
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier),
      )
      .unique();
    if (user !== null) {
      return user._id;
    }
    return await ctx.db.insert("users", {
      name: identity.name,
      email: identity.email,
      tokenIdentifier: identity.tokenIdentifier,
    });
  },
});

/**
 * The signed-in user's row, or `null` when signed out. Throws `USER_NOT_FOUND`
 * if `/auth/callback` failed to create it (see `src/lib/sync-current-user.ts`).
 */
export const getCurrentUser = query({
  args: {},
  returns: v.union(v.null(), schema.doc("users")),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }
    if (!isOwnerIdentity(identity)) {
      throw new ConvexError({
        code: "FORBIDDEN",
        message: "Only the portfolio owner can access this account.",
      });
    }
    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier),
      )
      .unique();
    if (user === null) {
      throw new ConvexError({
        code: "USER_NOT_FOUND",
        message:
          "The signed-in user has no account record yet. Sign out and sign in again.",
      });
    }
    return user;
  },
});
