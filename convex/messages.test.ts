import { convexTest } from "convex-test";
import { describe, expect, it, vi } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";
import { OWNER_EMAIL } from "./shared/owner";
import { RATE_LIMITS } from "./shared/contact";
import { modules } from "./test.setup";

const valid = {
  name: "Jane Wanjiku",
  email: "jane@company.com",
  topic: "Job opportunity",
  body: "Hello Dennis, we would love to chat.",
};

function setup() {
  vi.useFakeTimers();
  return convexTest(schema, modules);
}

async function countMessages(t: ReturnType<typeof convexTest>) {
  return await t.run(async (ctx) => (await ctx.db.query("messages").take(100)).length);
}

describe("messages.send", () => {
  it("stores a valid message as unread", async () => {
    const t = setup();
    await t.mutation(api.messages.send, valid);
    const rows = await t.run(async (ctx) => await ctx.db.query("messages").take(10));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.read).toBe(false);
    vi.useRealTimers();
  });

  it("silently drops honeypot submissions", async () => {
    const t = setup();
    await t.mutation(api.messages.send, { ...valid, website: "http://spam.example" });
    expect(await countMessages(t)).toBe(0);
    vi.useRealTimers();
  });

  it("rejects invalid input", async () => {
    const t = setup();
    await expect(t.mutation(api.messages.send, { ...valid, body: "hi" })).rejects.toThrow();
    vi.useRealTimers();
  });

  it("limits messages per sender within the window", async () => {
    const t = setup();
    for (let i = 0; i < RATE_LIMITS.perSender; i++) {
      await t.mutation(api.messages.send, valid);
    }
    await expect(
      t.mutation(api.messages.send, { ...valid, email: "JANE@company.com" }),
    ).rejects.toThrow(/try again in an hour/);
    // A different sender is unaffected.
    await t.mutation(api.messages.send, { ...valid, email: "other@company.com" });
    expect(await countMessages(t)).toBe(RATE_LIMITS.perSender + 1);
    vi.useRealTimers();
  });
});

describe("inbox access", () => {
  it("only the owner can list messages", async () => {
    const t = setup();
    await t.mutation(api.messages.send, valid);
    const args = { paginationOpts: { numItems: 10, cursor: null } };

    const anonymous = await t.query(api.messages.list, args);
    expect(anonymous.page).toHaveLength(0);

    const stranger = t.withIdentity({ email: "someone@else.com" });
    expect((await stranger.query(api.messages.list, args)).page).toHaveLength(0);
    expect(await stranger.query(api.messages.canViewInbox, {})).toBe(false);

    const owner = t.withIdentity({
      email: OWNER_EMAIL.toUpperCase(),
      emailVerified: true,
    });
    expect((await owner.query(api.messages.list, args)).page).toHaveLength(1);
    expect(await owner.query(api.messages.canViewInbox, {})).toBe(true);
    vi.useRealTimers();
  });

  it("blocks non-owners from changing or deleting messages", async () => {
    const t = setup();
    await t.mutation(api.messages.send, valid);
    const id = await t.run(async (ctx) => (await ctx.db.query("messages").first())!._id);

    await expect(t.mutation(api.messages.remove, { id })).rejects.toThrow();
    const stranger = t.withIdentity({ email: "someone@else.com" });
    await expect(stranger.mutation(api.messages.setRead, { id, read: true })).rejects.toThrow();
    await expect(stranger.mutation(api.messages.remove, { id })).rejects.toThrow();

    const owner = t.withIdentity({ email: OWNER_EMAIL, emailVerified: true });
    await owner.mutation(api.messages.setRead, { id, read: true });
    await owner.mutation(api.messages.remove, { id });
    expect(await countMessages(t)).toBe(0);
    vi.useRealTimers();
  });
});
