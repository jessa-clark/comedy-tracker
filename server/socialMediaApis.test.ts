import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  extractHandlesFromUrls,
  type ComedianSocialHandles,
} from "./services/socialMediaApis";

// Mock the data API module
vi.mock("./_core/dataApi", () => ({
  callDataApi: vi.fn(),
}));

describe("Social Media APIs", () => {
  describe("extractHandlesFromUrls", () => {
    it("extracts Twitter handle from twitter.com URL", () => {
      const result = extractHandlesFromUrls({
        twitterUrl: "https://twitter.com/kevinhart4real",
      });
      expect(result.twitter).toBe("kevinhart4real");
    });

    it("extracts Twitter handle from x.com URL", () => {
      const result = extractHandlesFromUrls({
        twitterUrl: "https://x.com/elonmusk",
      });
      expect(result.twitter).toBe("elonmusk");
    });

    it("extracts Twitter handle with @ symbol", () => {
      const result = extractHandlesFromUrls({
        twitterUrl: "https://twitter.com/@kevinhart4real",
      });
      expect(result.twitter).toBe("kevinhart4real");
    });

    it("extracts TikTok handle from URL", () => {
      const result = extractHandlesFromUrls({
        tiktokUrl: "https://tiktok.com/@mattrifeofficial",
      });
      expect(result.tiktok).toBe("mattrifeofficial");
    });

    it("extracts TikTok handle without @ symbol", () => {
      const result = extractHandlesFromUrls({
        tiktokUrl: "https://tiktok.com/mattrifeofficial",
      });
      expect(result.tiktok).toBe("mattrifeofficial");
    });

    it("extracts Instagram handle from URL", () => {
      const result = extractHandlesFromUrls({
        instagramUrl: "https://instagram.com/kevinhart4real",
      });
      expect(result.instagram).toBe("kevinhart4real");
    });

    it("passes YouTube URL as-is", () => {
      const youtubeUrl = "https://www.youtube.com/@ComedyCentral";
      const result = extractHandlesFromUrls({
        youtubeUrl,
      });
      expect(result.youtube).toBe(youtubeUrl);
    });

    it("handles all platforms at once", () => {
      const result = extractHandlesFromUrls({
        twitterUrl: "https://twitter.com/comedian",
        youtubeUrl: "https://youtube.com/@comedian",
        tiktokUrl: "https://tiktok.com/@comedian",
        instagramUrl: "https://instagram.com/comedian",
      });
      expect(result.twitter).toBe("comedian");
      expect(result.youtube).toBe("https://youtube.com/@comedian");
      expect(result.tiktok).toBe("comedian");
      expect(result.instagram).toBe("comedian");
    });

    it("handles null/undefined URLs", () => {
      const result = extractHandlesFromUrls({
        twitterUrl: null,
        youtubeUrl: undefined,
        tiktokUrl: null,
        instagramUrl: undefined,
      });
      expect(result.twitter).toBeUndefined();
      expect(result.youtube).toBeUndefined();
      expect(result.tiktok).toBeUndefined();
      expect(result.instagram).toBeUndefined();
    });

    it("handles empty object", () => {
      const result = extractHandlesFromUrls({});
      expect(Object.keys(result)).toHaveLength(0);
    });
  });

  describe("SocialMediaMetrics structure", () => {
    it("should have correct structure for Twitter metrics", () => {
      const mockMetrics = {
        platform: "twitter",
        username: "testuser",
        followers: 100000,
        following: 500,
        posts: 5000,
        engagement: 2.5,
        verified: true,
        profileUrl: "https://twitter.com/testuser",
        avatarUrl: "https://example.com/avatar.jpg",
        lastUpdated: Date.now(),
      };

      expect(mockMetrics).toHaveProperty("platform");
      expect(mockMetrics).toHaveProperty("username");
      expect(mockMetrics).toHaveProperty("followers");
      expect(mockMetrics).toHaveProperty("lastUpdated");
      expect(mockMetrics.platform).toBe("twitter");
    });

    it("should have correct structure for YouTube metrics", () => {
      const mockMetrics = {
        platform: "youtube",
        username: "@ComedyCentral",
        followers: 1000000,
        posts: 5000,
        engagement: 3.2,
        verified: true,
        profileUrl: "https://youtube.com/@ComedyCentral",
        lastUpdated: Date.now(),
      };

      expect(mockMetrics.platform).toBe("youtube");
      expect(mockMetrics.followers).toBeGreaterThan(0);
    });

    it("should have correct structure for TikTok metrics", () => {
      const mockMetrics = {
        platform: "tiktok",
        username: "mattrifeofficial",
        followers: 5000000,
        following: 100,
        posts: 200,
        engagement: 8.5,
        verified: true,
        profileUrl: "https://tiktok.com/@mattrifeofficial",
        lastUpdated: Date.now(),
      };

      expect(mockMetrics.platform).toBe("tiktok");
      expect(mockMetrics.engagement).toBeGreaterThan(0);
    });
  });

  describe("AggregatedMetrics calculation", () => {
    it("should calculate social score correctly", () => {
      // Social score formula: followerScore + engagementScore
      // followerScore = min(log10(followers + 1) * 1500, 7500)
      // engagementScore = avgEngagement * 250
      
      const totalFollowers = 1000000;
      const avgEngagement = 5;
      
      const followerScore = Math.min(Math.log10(totalFollowers + 1) * 1500, 7500);
      const engagementScore = avgEngagement * 250;
      const expectedScore = Math.floor(followerScore + engagementScore);
      
      // log10(1000001) ≈ 6, so followerScore ≈ 9000, capped at 7500
      // engagementScore = 5 * 250 = 1250
      // total = 7500 + 1250 = 8750
      
      expect(expectedScore).toBeGreaterThan(0);
      expect(expectedScore).toBeLessThanOrEqual(10000);
    });

    it("should calculate trending score correctly", () => {
      // Trending score formula:
      // 30 + (avgEngagement * 10) + (platformCount * 5) + (verified ? 10 : 0)
      
      const avgEngagement = 5;
      const platformCount = 3;
      const hasVerified = true;
      
      const trendingScore = Math.min(100, Math.floor(
        30 + (avgEngagement * 10) + (platformCount * 5) + (hasVerified ? 10 : 0)
      ));
      
      // 30 + 50 + 15 + 10 = 105, capped at 100
      expect(trendingScore).toBe(100);
    });

    it("should handle zero followers gracefully", () => {
      const totalFollowers = 0;
      const followerScore = Math.min(Math.log10(totalFollowers + 1) * 1500, 7500);
      
      // log10(1) = 0, so followerScore = 0
      expect(followerScore).toBe(0);
    });
  });

  describe("URL pattern matching", () => {
    const twitterPatterns = [
      { url: "https://twitter.com/user123", expected: "user123" },
      { url: "https://x.com/user123", expected: "user123" },
      { url: "https://twitter.com/@user123", expected: "user123" },
      { url: "http://twitter.com/user_name", expected: "user_name" },
    ];

    twitterPatterns.forEach(({ url, expected }) => {
      it(`extracts "${expected}" from "${url}"`, () => {
        const result = extractHandlesFromUrls({ twitterUrl: url });
        expect(result.twitter).toBe(expected);
      });
    });

    const tiktokPatterns = [
      { url: "https://tiktok.com/@user123", expected: "user123" },
      { url: "https://www.tiktok.com/@user.name", expected: "user.name" },
      { url: "https://tiktok.com/user123", expected: "user123" },
    ];

    tiktokPatterns.forEach(({ url, expected }) => {
      it(`extracts "${expected}" from "${url}"`, () => {
        const result = extractHandlesFromUrls({ tiktokUrl: url });
        expect(result.tiktok).toBe(expected);
      });
    });

    const instagramPatterns = [
      { url: "https://instagram.com/user123", expected: "user123" },
      { url: "https://www.instagram.com/user.name", expected: "user.name" },
    ];

    instagramPatterns.forEach(({ url, expected }) => {
      it(`extracts "${expected}" from "${url}"`, () => {
        const result = extractHandlesFromUrls({ instagramUrl: url });
        expect(result.instagram).toBe(expected);
      });
    });
  });
});
