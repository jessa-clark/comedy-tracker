import { getDb } from "../db";
import { comedians } from "../../drizzle/schema";
import { eq, sql } from "drizzle-orm";
import { 
  getAggregatedMetrics, 
  extractHandlesFromUrls,
  getTwitterMetrics,
  getYouTubeMetrics,
  getTikTokMetrics,
  type AggregatedMetrics,
  type SocialMediaMetrics
} from "./socialMediaApis";

/**
 * Social Media Score Service
 * 
 * This service calculates and updates trending scores for comedians
 * using real social media APIs (Twitter, YouTube, TikTok).
 */

interface ComedianScoreUpdate {
  id: number;
  name: string;
  oldScore: number;
  newScore: number;
  oldTrending: number;
  newTrending: number;
  platforms: SocialMediaMetrics[];
}

export class SocialMediaService {
  /**
   * Update social scores for all comedians using real APIs
   */
  async updateAllSocialScores(): Promise<{
    updated: number;
    updates: ComedianScoreUpdate[];
    errors: string[];
  }> {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    const results = {
      updated: 0,
      updates: [] as ComedianScoreUpdate[],
      errors: [] as string[],
    };

    try {
      // Get all comedians
      const allComedians = await db.select().from(comedians);

      for (const comedian of allComedians) {
        try {
          // Extract social handles from URLs
          const handles = extractHandlesFromUrls({
            twitterUrl: comedian.twitterUrl,
            youtubeUrl: comedian.youtubeUrl,
            tiktokUrl: comedian.tiktokUrl,
            instagramUrl: comedian.instagramUrl,
          });

          // Skip if no social handles
          if (!handles.twitter && !handles.youtube && !handles.tiktok && !handles.instagram) {
            // Use simulated data for comedians without social links
            const simulatedMetrics = await this.getSimulatedMetrics(comedian);
            
            await db
              .update(comedians)
              .set({
                socialScore: simulatedMetrics.socialScore,
                trendingScore: simulatedMetrics.trendingScore,
                followerCount: simulatedMetrics.totalFollowers,
              })
              .where(eq(comedians.id, comedian.id));

            results.updates.push({
              id: comedian.id,
              name: comedian.name,
              oldScore: comedian.socialScore || 0,
              newScore: simulatedMetrics.socialScore,
              oldTrending: comedian.trendingScore || 0,
              newTrending: simulatedMetrics.trendingScore,
              platforms: [],
            });
            results.updated++;
            continue;
          }

          // Fetch real metrics from APIs
          const metrics = await getAggregatedMetrics(handles);

          // Update database
          await db
            .update(comedians)
            .set({
              socialScore: metrics.socialScore,
              trendingScore: metrics.trendingScore,
              followerCount: metrics.totalFollowers,
            })
            .where(eq(comedians.id, comedian.id));

          results.updates.push({
            id: comedian.id,
            name: comedian.name,
            oldScore: comedian.socialScore || 0,
            newScore: metrics.socialScore,
            oldTrending: comedian.trendingScore || 0,
            newTrending: metrics.trendingScore,
            platforms: metrics.platforms,
          });
          results.updated++;

          // Add small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 500));

        } catch (error) {
          results.errors.push(`Error updating ${comedian.name}: ${error}`);
        }
      }
    } catch (error) {
      results.errors.push(`Database error: ${error}`);
    }

    return results;
  }

  /**
   * Update social scores for a single comedian
   */
  async updateComedianScore(comedianId: number): Promise<AggregatedMetrics | null> {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    const [comedian] = await db
      .select()
      .from(comedians)
      .where(eq(comedians.id, comedianId))
      .limit(1);

    if (!comedian) {
      return null;
    }

    const handles = extractHandlesFromUrls({
      twitterUrl: comedian.twitterUrl,
      youtubeUrl: comedian.youtubeUrl,
      tiktokUrl: comedian.tiktokUrl,
      instagramUrl: comedian.instagramUrl,
    });

    if (!handles.twitter && !handles.youtube && !handles.tiktok && !handles.instagram) {
      return this.getSimulatedMetrics(comedian);
    }

    const metrics = await getAggregatedMetrics(handles);

    await db
      .update(comedians)
      .set({
        socialScore: metrics.socialScore,
        trendingScore: metrics.trendingScore,
        followerCount: metrics.totalFollowers,
      })
      .where(eq(comedians.id, comedian.id));

    return metrics;
  }

  /**
   * Get simulated metrics for comedians without social links
   * Uses existing data patterns and simulated growth
   */
  private async getSimulatedMetrics(comedian: any): Promise<AggregatedMetrics> {
    // Base metrics from existing data
    const baseFollowers = comedian.followerCount || 10000;
    
    // Simulate weekly growth/fluctuation (-5% to +10%)
    const growthFactor = 0.95 + Math.random() * 0.15;
    
    const totalFollowers = Math.floor(baseFollowers * growthFactor);
    
    // Simulate engagement (1-6%)
    const engagementRate = 0.01 + Math.random() * 0.05;

    // Calculate social score (0-10000)
    const followerScore = Math.min(Math.log10(totalFollowers + 1) * 1500, 7500);
    const engagementScore = engagementRate * 100 * 25;
    const socialScore = Math.floor(followerScore + engagementScore);

    // Calculate trending score (0-100)
    const upcomingBoost = comedian.isUpcoming ? 15 : 0;
    const viralFactor = Math.random() > 0.9 ? Math.random() * 20 : 0;
    
    const trendingScore = Math.min(100, Math.floor(
      30 + (engagementRate * 1000) + upcomingBoost + viralFactor
    ));

    return {
      totalFollowers,
      totalEngagement: engagementRate * 100,
      platforms: [],
      socialScore,
      trendingScore,
      lastUpdated: Date.now(),
    };
  }

  /**
   * Fetch metrics for a specific platform
   */
  async getPlatformMetrics(platform: "twitter" | "youtube" | "tiktok", handle: string): Promise<SocialMediaMetrics> {
    switch (platform) {
      case "twitter":
        return getTwitterMetrics(handle);
      case "youtube":
        return getYouTubeMetrics(handle);
      case "tiktok":
        return getTikTokMetrics(handle);
      default:
        throw new Error(`Unknown platform: ${platform}`);
    }
  }

  /**
   * Identify trending comedians (top risers)
   */
  async getTopTrending(limit: number = 10): Promise<any[]> {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    const trending = await db
      .select()
      .from(comedians)
      .orderBy(sql`${comedians.trendingScore} DESC`)
      .limit(limit);

    return trending;
  }

  /**
   * Get comedians with highest social scores
   */
  async getTopByFollowers(limit: number = 10): Promise<any[]> {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    const top = await db
      .select()
      .from(comedians)
      .orderBy(sql`${comedians.followerCount} DESC`)
      .limit(limit);

    return top;
  }
}

export function createSocialMediaService(): SocialMediaService {
  return new SocialMediaService();
}
