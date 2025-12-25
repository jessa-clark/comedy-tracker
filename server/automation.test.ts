import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock admin user context
function createAdminContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-user",
      email: "admin@example.com",
      name: "Admin User",
      loginMethod: "manus",
      role: "admin",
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

// Mock regular user context
function createUserContext(): TrpcContext {
  return {
    user: {
      id: 2,
      openId: "regular-user",
      email: "user@example.com",
      name: "Regular User",
      loginMethod: "manus",
      role: "user",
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

describe("automation router", () => {
  describe("getJobStatus", () => {
    it("allows admin to get job status", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.automation.getJobStatus();

      expect(result).toHaveProperty("eventSync");
      expect(result).toHaveProperty("socialUpdate");
      expect(result).toHaveProperty("notificationCheck");
      
      // Each job should have lastRun and nextRun
      expect(result.eventSync).toHaveProperty("lastRun");
      expect(result.eventSync).toHaveProperty("nextRun");
    });

    it("denies non-admin users from getting job status", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.automation.getJobStatus()).rejects.toThrow();
    });
  });

  describe("syncEvents", () => {
    it("requires Ticketmaster API key", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Without API key, should throw PRECONDITION_FAILED
      await expect(caller.automation.syncEvents()).rejects.toThrow(/API key not configured/);
    });

    it("denies non-admin users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.automation.syncEvents()).rejects.toThrow();
    });
  });

  describe("updateSocialScores", () => {
    it("allows admin to update social scores", { timeout: 60000 }, async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.automation.updateSocialScores();

      expect(result).toHaveProperty("jobName", "Social Score Update");
      expect(result).toHaveProperty("success");
      expect(result).toHaveProperty("startTime");
      expect(result).toHaveProperty("endTime");
      expect(result).toHaveProperty("details");
    }, 30000);

    it("denies non-admin users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.automation.updateSocialScores()).rejects.toThrow();
    });
  });

  describe("sendNotifications", () => {
    it("allows admin to send notifications", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.automation.sendNotifications();

      expect(result).toHaveProperty("jobName", "User Notifications");
      expect(result).toHaveProperty("success");
      expect(result).toHaveProperty("details");
    });

    it("denies non-admin users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.automation.sendNotifications()).rejects.toThrow();
    });
  });

  describe("getTrending", () => {
    it("allows public access to trending comedians", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.automation.getTrending({ limit: 5 });

      expect(Array.isArray(result)).toBe(true);
    });

    it("respects limit parameter", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.automation.getTrending({ limit: 3 });

      expect(result.length).toBeLessThanOrEqual(3);
    });
  });

  describe("runAllDueJobs", () => {
    it("allows admin to run all due jobs", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.automation.runAllDueJobs();

      expect(Array.isArray(result)).toBe(true);
      // Each result should have job properties
      result.forEach((job: any) => {
        expect(job).toHaveProperty("jobName");
        expect(job).toHaveProperty("success");
      });
    }, 30000);

    it("denies non-admin users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.automation.runAllDueJobs()).rejects.toThrow();
    });
  });
});
