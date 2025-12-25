import { getDb } from "../db";
import { comedians } from "../../drizzle/schema";
import { eq, sql } from "drizzle-orm";
import { invokeLLM } from "../_core/llm";

/**
 * Social Media Score Service
 * 
 * This service calculates and updates trending scores for comedians
 * based on various engagement metrics. In production, this would
 * integrate with real social media APIs. For now, we use a combination
 * of simulated metrics and LLM-based popularity estimation.
 */

interface SocialMetrics {
  twitterFollowers?: number;
  instagramFollowers?: number;
  youtubeSubscribers?: number;
  recentMentions?: number;
  engagementRate?: number;
}

interface ComedianScoreUpdate {
  id: number;
  name: string;
  oldScore: number;
  newScore: number;
  oldTrending: number;
  newTrending: number;
}

export class SocialMediaService {
  /**
   * Update social scores for all comedians
   * Uses a combination of existing data patterns and simulated growth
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
          // Calculate new scores based on simulated engagement
          const metrics = await this.getSimulatedMetrics(comedian);
          const newSocialScore = this.calculateSocialScore(metrics);
          const newTrendingScore = this.calculateTrendingScore(comedian, metrics);

          // Update if scores changed significantly (>5% change)
          const socialChange = Math.abs(newSocialScore - (comedian.socialScore || 0)) / Math.max(comedian.socialScore || 1, 1);
          const trendingChange = Math.abs(newTrendingScore - (comedian.trendingScore || 0)) / Math.max(comedian.trendingScore || 1, 1);

          if (socialChange > 0.05 || trendingChange > 0.05) {
            await db
              .update(comedians)
              .set({
                socialScore: newSocialScore,
                trendingScore: newTrendingScore,
                followerCount: metrics.totalFollowers,
              })
              .where(eq(comedians.id, comedian.id));

            results.updates.push({
              id: comedian.id,
              name: comedian.name,
              oldScore: comedian.socialScore || 0,
              newScore: newSocialScore,
              oldTrending: comedian.trendingScore || 0,
              newTrending: newTrendingScore,
            });
            results.updated++;
          }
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
   * Get simulated social media metrics for a comedian
   * In production, this would call real APIs
   */
  private async getSimulatedMetrics(comedian: any): Promise<SocialMetrics & { totalFollowers: number }> {
    // Base metrics from existing data
    const baseFollowers = comedian.followerCount || 10000;
    
    // Simulate weekly growth/fluctuation (-5% to +10%)
    const growthFactor = 0.95 + Math.random() * 0.15;
    
    // Distribute followers across platforms
    const twitterFollowers = Math.floor(baseFollowers * 0.3 * growthFactor);
    const instagramFollowers = Math.floor(baseFollowers * 0.5 * growthFactor);
    const youtubeSubscribers = Math.floor(baseFollowers * 0.2 * growthFactor);
    
    // Simulate recent activity
    const recentMentions = Math.floor(Math.random() * 1000) + 100;
    const engagementRate = 0.01 + Math.random() * 0.05; // 1-6% engagement

    const totalFollowers = twitterFollowers + instagramFollowers + youtubeSubscribers;

    return {
      twitterFollowers,
      instagramFollowers,
      youtubeSubscribers,
      recentMentions,
      engagementRate,
      totalFollowers,
    };
  }

  /**
   * Calculate overall social score (0-10000)
   */
  private calculateSocialScore(metrics: SocialMetrics & { totalFollowers: number }): number {
    // Weighted calculation
    const followerScore = Math.min(metrics.totalFollowers / 100, 5000);
    const mentionScore = Math.min((metrics.recentMentions || 0) * 2, 2500);
    const engagementScore = Math.min((metrics.engagementRate || 0) * 50000, 2500);
    
    return Math.floor(followerScore + mentionScore + engagementScore);
  }

  /**
   * Calculate trending score (0-100)
   * Higher scores indicate rising popularity
   */
  private calculateTrendingScore(comedian: any, metrics: SocialMetrics): number {
    // Base trending on engagement and recent activity
    const engagementFactor = (metrics.engagementRate || 0.02) * 1000;
    const mentionFactor = Math.min((metrics.recentMentions || 0) / 50, 30);
    
    // Boost for "upcoming" comedians
    const upcomingBoost = comedian.isUpcoming ? 15 : 0;
    
    // Random viral factor (simulates unexpected popularity spikes)
    const viralFactor = Math.random() > 0.9 ? Math.random() * 20 : 0;
    
    const score = Math.min(100, Math.floor(
      engagementFactor + mentionFactor + upcomingBoost + viralFactor + 30
    ));
    
    return score;
  }

  /**
   * Use LLM to estimate comedian popularity based on name recognition
   * This provides a baseline for new comedians without social data
   */
  async estimatePopularityWithLLM(comedianName: string): Promise<{
    estimatedFollowers: number;
    popularityTier: "unknown" | "emerging" | "established" | "famous" | "superstar";
    reasoning: string;
  }> {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: `You are a comedy industry expert. Estimate the popularity of comedians based on their name recognition. Respond in JSON format with: estimatedFollowers (number), popularityTier (one of: unknown, emerging, established, famous, superstar), reasoning (brief explanation).`,
          },
          {
            role: "user",
            content: `Estimate the popularity of comedian: ${comedianName}`,
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "popularity_estimate",
            strict: true,
            schema: {
              type: "object",
              properties: {
                estimatedFollowers: { type: "integer", description: "Estimated total social media followers" },
                popularityTier: { 
                  type: "string", 
                  enum: ["unknown", "emerging", "established", "famous", "superstar"],
                  description: "Popularity tier" 
                },
                reasoning: { type: "string", description: "Brief explanation" },
              },
              required: ["estimatedFollowers", "popularityTier", "reasoning"],
              additionalProperties: false,
            },
          },
        },
      });

      const content = response.choices[0]?.message?.content;
      if (content && typeof content === 'string') {
        return JSON.parse(content);
      }
    } catch (error) {
      console.error("LLM popularity estimation failed:", error);
    }

    // Default fallback
    return {
      estimatedFollowers: 50000,
      popularityTier: "emerging",
      reasoning: "Unable to estimate, using default values",
    };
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
}

export function createSocialMediaService(): SocialMediaService {
  return new SocialMediaService();
}
