import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock authenticated user context
function createAuthContext(role: "user" | "admin" = "user"): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

// Mock public context (no user)
function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("comedian router", () => {
  it("lists comedians without authentication", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.comedian.list({ limit: 10 });

    expect(Array.isArray(result)).toBe(true);
  });

  it("lists featured comedians", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.comedian.getFeatured({ limit: 5 });

    expect(Array.isArray(result)).toBe(true);
    // All returned comedians should be featured
    result.forEach((comedian) => {
      expect(comedian.isFeatured).toBe(true);
    });
  });

  it("lists hotlist comedians", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.comedian.getHotlist({ limit: 5 });

    expect(Array.isArray(result)).toBe(true);
    // All returned comedians should be upcoming (rising stars)
    result.forEach((comedian) => {
      expect(comedian.isUpcoming).toBe(true);
    });
  });
});

describe("event router", () => {
  it("lists events without authentication", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.event.list({ limit: 10 });

    expect(Array.isArray(result)).toBe(true);
  });

  it("lists featured events", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.event.getFeatured({ limit: 5 });

    expect(Array.isArray(result)).toBe(true);
    // All returned events should be featured
    result.forEach((item) => {
      expect(item.event.isFeatured).toBe(true);
    });
  });

  it("searches events by location", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // Search near Los Angeles
    const result = await caller.event.getNearby({
      latitude: 34.0522,
      longitude: -118.2437,
      radiusMiles: 50,
      limit: 10,
    });

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("venue router", () => {
  it("lists venues without authentication", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.venue.list({ limit: 10 });

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("user router - protected routes", () => {
  it("requires authentication for getFollows", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.user.getFollows()).rejects.toThrow();
  });

  it("allows authenticated users to get follows", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.user.getFollows();

    expect(Array.isArray(result)).toBe(true);
  });

  it("requires authentication for notifications", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.user.getNotifications({ limit: 10 })).rejects.toThrow();
  });
});

describe("admin router", () => {
  it("allows admin to get stats", async () => {
    const ctx = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.getStats();

    expect(result).toHaveProperty("users");
    expect(result).toHaveProperty("comedians");
    expect(result).toHaveProperty("events");
    expect(result).toHaveProperty("venues");
    expect(result).toHaveProperty("upcomingEvents");
  });

  it("denies non-admin users from getting stats", async () => {
    const ctx = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    await expect(caller.admin.getStats()).rejects.toThrow();
  });
});
