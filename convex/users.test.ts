import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";
import { OWNER_EMAIL } from "./shared/owner";
import { modules } from "./test.setup";

function setup() {
  return convexTest(schema, modules);
}

describe("current user access", () => {
  it("creates and reads a verified owner account", async () => {
    const owner = setup().withIdentity({
      email: OWNER_EMAIL,
      emailVerified: true,
      name: "Portfolio Owner",
    });

    const id = await owner.mutation(api.users.updateCurrentUser, {});
    const user = await owner.query(api.users.getCurrentUser, {});

    expect(user?._id).toBe(id);
    expect(user?.email).toBe(OWNER_EMAIL);
  });

  it("rejects other and unverified accounts", async () => {
    const stranger = setup().withIdentity({
      email: "someone@example.com",
      emailVerified: true,
    });
    const unverifiedOwner = setup().withIdentity({
      email: OWNER_EMAIL,
      emailVerified: false,
    });

    await expect(stranger.mutation(api.users.updateCurrentUser, {})).rejects.toThrow();
    await expect(stranger.query(api.users.getCurrentUser, {})).rejects.toThrow();
    await expect(unverifiedOwner.mutation(api.users.updateCurrentUser, {})).rejects.toThrow();
    await expect(unverifiedOwner.query(api.users.getCurrentUser, {})).rejects.toThrow();
  });

  it("returns null when no user is authenticated", async () => {
    expect(await setup().query(api.users.getCurrentUser, {})).toBeNull();
  });
});
