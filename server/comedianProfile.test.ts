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

describe("Enhanced Comedian Profiles", () => {
  describe("comedian.getBySlug", () => {
    it("returns comedian with enhanced profile fields", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      // Test with a real comedian slug from seed data
      const comedian = await caller.comedian.getBySlug({ slug: "kevin-hart" });

      expect(comedian).toBeDefined();
      expect(comedian.name).toBe("Kevin Hart");
      expect(comedian.slug).toBe("kevin-hart");
      
      // Check enhanced fields exist
      expect(comedian).toHaveProperty("podcastUrl");
      expect(comedian).toHaveProperty("podcastName");
      expect(comedian).toHaveProperty("newsletterUrl");
      expect(comedian).toHaveProperty("merchUrl");
      expect(comedian).toHaveProperty("imdbUrl");
      expect(comedian).toHaveProperty("wikipediaUrl");
      expect(comedian).toHaveProperty("netflixUrl");
      expect(comedian).toHaveProperty("spotifyUrl");
      expect(comedian).toHaveProperty("featuredVideos");
      expect(comedian).toHaveProperty("hometown");
      expect(comedian).toHaveProperty("birthYear");
      expect(comedian).toHaveProperty("debutYear");
      expect(comedian).toHaveProperty("genres");
      expect(comedian).toHaveProperty("awards");
      expect(comedian).toHaveProperty("specials");
    });

    it("returns 404 for non-existent comedian", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.comedian.getBySlug({ slug: "non-existent-comedian" })
      ).rejects.toThrow("Comedian not found");
    });
  });

  describe("comedian.list", () => {
    it("returns list of comedians with enhanced fields", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const comedians = await caller.comedian.list({ limit: 5 });

      expect(comedians).toBeDefined();
      expect(Array.isArray(comedians)).toBe(true);
      expect(comedians.length).toBeGreaterThan(0);

      // Check first comedian has enhanced fields
      const firstComedian = comedians[0];
      expect(firstComedian).toHaveProperty("podcastUrl");
      expect(firstComedian).toHaveProperty("featuredVideos");
      expect(firstComedian).toHaveProperty("genres");
    });

    it("filters comedians by search term", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const comedians = await caller.comedian.list({ search: "Kevin" });

      expect(comedians).toBeDefined();
      expect(comedians.some(c => c.name.includes("Kevin"))).toBe(true);
    });

    it("filters featured comedians", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const comedians = await caller.comedian.list({ featured: true });

      expect(comedians).toBeDefined();
      expect(comedians.every(c => c.isFeatured)).toBe(true);
    });
  });

  describe("comedian.getHotlist", () => {
    it("returns trending comedians sorted by trending score", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const hotlist = await caller.comedian.getHotlist({ limit: 5 });

      expect(hotlist).toBeDefined();
      expect(Array.isArray(hotlist)).toBe(true);
      expect(hotlist.length).toBeLessThanOrEqual(5);

      // Verify sorted by trending score (descending)
      for (let i = 1; i < hotlist.length; i++) {
        const prevScore = hotlist[i - 1].trendingScore ?? 0;
        const currScore = hotlist[i].trendingScore ?? 0;
        expect(prevScore).toBeGreaterThanOrEqual(currScore);
      }
    });
  });

  describe("comedian.getFeatured", () => {
    it("returns featured comedians", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const featured = await caller.comedian.getFeatured({ limit: 3 });

      expect(featured).toBeDefined();
      expect(Array.isArray(featured)).toBe(true);
      expect(featured.every(c => c.isFeatured)).toBe(true);
    });
  });

  describe("comedian.update (admin)", () => {
    it("allows admin to update enhanced profile fields", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // First get a comedian to update
      const comedians = await caller.comedian.list({ limit: 1 });
      const comedianId = comedians[0].id;

      // Update with new enhanced fields
      const result = await caller.comedian.update({
        id: comedianId,
        podcastUrl: "https://example.com/podcast",
        podcastName: "Test Podcast",
        newsletterUrl: "https://example.com/newsletter",
        merchUrl: "https://example.com/merch",
        hometown: "Test City, USA",
        birthYear: 1985,
        debutYear: 2010,
        genres: JSON.stringify(["observational", "storytelling"]),
        specials: JSON.stringify([{ title: "Test Special", year: 2023, platform: "Netflix" }]),
      });

      expect(result.success).toBe(true);

      // Verify the update
      const updated = await caller.comedian.getById({ id: comedianId });
      expect(updated.podcastUrl).toBe("https://example.com/podcast");
      expect(updated.podcastName).toBe("Test Podcast");
      expect(updated.hometown).toBe("Test City, USA");
    });
  });
});

describe("Comedian Profile JSON Fields", () => {
  it("correctly parses featuredVideos JSON", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const comedian = await caller.comedian.getBySlug({ slug: "kevin-hart" });

    if (comedian.featuredVideos) {
      const videos = JSON.parse(comedian.featuredVideos);
      expect(Array.isArray(videos)).toBe(true);
      if (videos.length > 0) {
        expect(videos[0]).toHaveProperty("id");
        expect(videos[0]).toHaveProperty("title");
      }
    }
  });

  it("correctly parses specials JSON", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const comedian = await caller.comedian.getBySlug({ slug: "kevin-hart" });

    if (comedian.specials) {
      const specials = JSON.parse(comedian.specials);
      expect(Array.isArray(specials)).toBe(true);
      if (specials.length > 0) {
        expect(specials[0]).toHaveProperty("title");
        expect(specials[0]).toHaveProperty("year");
        expect(specials[0]).toHaveProperty("platform");
      }
    }
  });

  it("correctly parses genres JSON", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const comedian = await caller.comedian.getBySlug({ slug: "kevin-hart" });

    if (comedian.genres) {
      const genres = JSON.parse(comedian.genres);
      expect(Array.isArray(genres)).toBe(true);
      expect(genres.every((g: unknown) => typeof g === "string")).toBe(true);
    }
  });

  it("correctly parses awards JSON", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const comedian = await caller.comedian.getBySlug({ slug: "kevin-hart" });

    if (comedian.awards) {
      const awards = JSON.parse(comedian.awards);
      expect(Array.isArray(awards)).toBe(true);
      expect(awards.every((a: unknown) => typeof a === "string")).toBe(true);
    }
  });
});
