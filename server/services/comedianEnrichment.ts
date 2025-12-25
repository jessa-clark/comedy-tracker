import { callDataApi } from "../_core/dataApi";
import { getDb } from "../db";
import { comedians } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Comedian Data Enrichment Service
 * 
 * Fetches real data about comedians from various APIs:
 * - YouTube videos and channel info
 * - Twitter profile data
 * - TikTok profile data
 * - Wikipedia summaries (via search)
 */

export interface EnrichedComedianData {
  name: string;
  bio?: string;
  imageUrl?: string;
  hometown?: string;
  birthYear?: number;
  debutYear?: number;
  genres?: string[];
  // Social links
  websiteUrl?: string;
  twitterUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  tiktokUrl?: string;
  facebookUrl?: string;
  // Additional links
  podcastUrl?: string;
  podcastName?: string;
  newsletterUrl?: string;
  merchUrl?: string;
  imdbUrl?: string;
  wikipediaUrl?: string;
  spotifyUrl?: string;
  netflixUrl?: string;
  // Content
  featuredVideos?: { id: string; title: string; thumbnail?: string }[];
  specials?: { title: string; year: number; platform: string }[];
  awards?: string[];
  // Metrics
  followerCount?: number;
  socialScore?: number;
}

/**
 * Fetch YouTube videos for a comedian
 */
export async function fetchYouTubeVideos(
  channelIdOrSearch: string,
  comedianName: string
): Promise<{ id: string; title: string; thumbnail?: string }[]> {
  const videos: { id: string; title: string; thumbnail?: string }[] = [];

  try {
    // First try to get channel videos if we have a channel ID/URL
    if (channelIdOrSearch.includes("youtube.com") || channelIdOrSearch.startsWith("UC")) {
      const channelResponse = await callDataApi("Youtube/get_channel_videos", {
        query: {
          id: channelIdOrSearch,
          filter: "videos_latest",
          hl: "en",
          gl: "US",
        },
      }) as any;

      if (channelResponse?.contents) {
        for (const item of channelResponse.contents.slice(0, 5)) {
          if (item.type === "video" && item.video) {
            videos.push({
              id: item.video.videoId,
              title: item.video.title,
              thumbnail: item.video.thumbnails?.[0]?.url,
            });
          }
        }
      }
    }

    // If no videos found, search for the comedian
    if (videos.length === 0) {
      const searchResponse = await callDataApi("Youtube/search", {
        query: {
          q: `${comedianName} stand up comedy`,
          hl: "en",
          gl: "US",
        },
      }) as any;

      if (searchResponse?.contents) {
        for (const item of searchResponse.contents.slice(0, 5)) {
          if (item.type === "video" && item.video) {
            videos.push({
              id: item.video.videoId,
              title: item.video.title,
              thumbnail: item.video.thumbnails?.[0]?.url,
            });
          }
        }
      }
    }
  } catch (error) {
    console.error(`[YouTube] Error fetching videos for ${comedianName}:`, error);
  }

  return videos;
}

/**
 * Fetch Twitter profile data
 */
export async function fetchTwitterProfile(username: string): Promise<{
  bio?: string;
  websiteUrl?: string;
  imageUrl?: string;
  followerCount?: number;
}> {
  try {
    const response = await callDataApi("Twitter/get_user_profile_by_username", {
      query: { username },
    }) as any;

    const userData = response?.result?.data?.user?.result;
    if (!userData) return {};

    const legacy = userData.legacy || {};
    
    // Extract website from entities
    let websiteUrl: string | undefined;
    const urlEntities = legacy.entities?.url?.urls || [];
    if (urlEntities.length > 0) {
      websiteUrl = urlEntities[0].expanded_url;
    }

    return {
      bio: legacy.description,
      websiteUrl,
      imageUrl: legacy.profile_image_url_https?.replace("_normal", "_400x400"),
      followerCount: legacy.followers_count,
    };
  } catch (error) {
    console.error(`[Twitter] Error fetching profile for ${username}:`, error);
    return {};
  }
}

/**
 * Fetch TikTok profile data
 */
export async function fetchTikTokProfile(username: string): Promise<{
  bio?: string;
  imageUrl?: string;
  followerCount?: number;
}> {
  try {
    const response = await callDataApi("Tiktok/get_user_info", {
      query: { uniqueId: username },
    }) as any;

    const userInfo = response?.userInfo || {};
    const user = userInfo.user || {};
    const stats = userInfo.stats || {};

    return {
      bio: user.signature,
      imageUrl: user.avatarLarger || user.avatarMedium,
      followerCount: stats.followerCount,
    };
  } catch (error) {
    console.error(`[TikTok] Error fetching profile for ${username}:`, error);
    return {};
  }
}

/**
 * Fetch YouTube channel details
 */
export async function fetchYouTubeChannel(channelIdOrUrl: string): Promise<{
  bio?: string;
  imageUrl?: string;
  subscriberCount?: number;
  customUrl?: string;
}> {
  try {
    const response = await callDataApi("Youtube/get_channel_details", {
      query: {
        id: channelIdOrUrl,
        hl: "en",
      },
    }) as any;

    if (!response) return {};

    const stats = response.stats || {};
    const avatars = response.avatar || [];

    return {
      bio: response.description,
      imageUrl: avatars.length > 0 ? avatars[avatars.length - 1]?.url : undefined,
      subscriberCount: stats.subscribers,
      customUrl: response.customUrl,
    };
  } catch (error) {
    console.error(`[YouTube] Error fetching channel:`, error);
    return {};
  }
}

/**
 * Enrich a comedian's profile with data from all available sources
 */
export async function enrichComedianProfile(
  comedianId: number
): Promise<EnrichedComedianData | null> {
  const db = await getDb();
  if (!db) return null;

  const [comedian] = await db
    .select()
    .from(comedians)
    .where(eq(comedians.id, comedianId))
    .limit(1);

  if (!comedian) return null;

  const enrichedData: EnrichedComedianData = {
    name: comedian.name,
  };

  // Fetch from Twitter if available
  if (comedian.twitterUrl) {
    const twitterHandle = comedian.twitterUrl.match(/(?:twitter\.com|x\.com)\/(@?[\w]+)/i)?.[1]?.replace("@", "");
    if (twitterHandle) {
      const twitterData = await fetchTwitterProfile(twitterHandle);
      if (twitterData.bio && !comedian.bio) {
        enrichedData.bio = twitterData.bio;
      }
      if (twitterData.websiteUrl && !comedian.websiteUrl) {
        enrichedData.websiteUrl = twitterData.websiteUrl;
      }
      if (twitterData.imageUrl && !comedian.imageUrl) {
        enrichedData.imageUrl = twitterData.imageUrl;
      }
      if (twitterData.followerCount) {
        enrichedData.followerCount = (enrichedData.followerCount || 0) + twitterData.followerCount;
      }
    }
  }

  // Fetch from YouTube if available
  if (comedian.youtubeUrl) {
    const youtubeData = await fetchYouTubeChannel(comedian.youtubeUrl);
    if (youtubeData.bio && !enrichedData.bio) {
      enrichedData.bio = youtubeData.bio;
    }
    if (youtubeData.imageUrl && !enrichedData.imageUrl) {
      enrichedData.imageUrl = youtubeData.imageUrl;
    }
    if (youtubeData.subscriberCount) {
      enrichedData.followerCount = (enrichedData.followerCount || 0) + youtubeData.subscriberCount;
    }

    // Fetch videos
    const videos = await fetchYouTubeVideos(comedian.youtubeUrl, comedian.name);
    if (videos.length > 0) {
      enrichedData.featuredVideos = videos;
    }
  } else {
    // Search for videos by name
    const videos = await fetchYouTubeVideos("", comedian.name);
    if (videos.length > 0) {
      enrichedData.featuredVideos = videos;
    }
  }

  // Fetch from TikTok if available
  if (comedian.tiktokUrl) {
    const tiktokHandle = comedian.tiktokUrl.match(/tiktok\.com\/@?([\w.]+)/i)?.[1];
    if (tiktokHandle) {
      const tiktokData = await fetchTikTokProfile(tiktokHandle);
      if (tiktokData.bio && !enrichedData.bio) {
        enrichedData.bio = tiktokData.bio;
      }
      if (tiktokData.imageUrl && !enrichedData.imageUrl) {
        enrichedData.imageUrl = tiktokData.imageUrl;
      }
      if (tiktokData.followerCount) {
        enrichedData.followerCount = (enrichedData.followerCount || 0) + tiktokData.followerCount;
      }
    }
  }

  return enrichedData;
}

/**
 * Update comedian in database with enriched data
 */
export async function updateComedianWithEnrichedData(
  comedianId: number,
  data: Partial<EnrichedComedianData>
): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    const updateData: Record<string, any> = {};

    if (data.bio) updateData.bio = data.bio;
    if (data.imageUrl) updateData.imageUrl = data.imageUrl;
    if (data.websiteUrl) updateData.websiteUrl = data.websiteUrl;
    if (data.podcastUrl) updateData.podcastUrl = data.podcastUrl;
    if (data.podcastName) updateData.podcastName = data.podcastName;
    if (data.newsletterUrl) updateData.newsletterUrl = data.newsletterUrl;
    if (data.merchUrl) updateData.merchUrl = data.merchUrl;
    if (data.imdbUrl) updateData.imdbUrl = data.imdbUrl;
    if (data.wikipediaUrl) updateData.wikipediaUrl = data.wikipediaUrl;
    if (data.spotifyUrl) updateData.spotifyUrl = data.spotifyUrl;
    if (data.netflixUrl) updateData.netflixUrl = data.netflixUrl;
    if (data.hometown) updateData.hometown = data.hometown;
    if (data.birthYear) updateData.birthYear = data.birthYear;
    if (data.debutYear) updateData.debutYear = data.debutYear;
    if (data.followerCount) updateData.followerCount = data.followerCount;
    
    // JSON fields
    if (data.featuredVideos) {
      updateData.featuredVideos = JSON.stringify(data.featuredVideos);
    }
    if (data.genres) {
      updateData.genres = JSON.stringify(data.genres);
    }
    if (data.specials) {
      updateData.specials = JSON.stringify(data.specials);
    }
    if (data.awards) {
      updateData.awards = JSON.stringify(data.awards);
    }

    if (Object.keys(updateData).length === 0) {
      return false;
    }

    await db
      .update(comedians)
      .set(updateData)
      .where(eq(comedians.id, comedianId));

    return true;
  } catch (error) {
    console.error(`[Enrichment] Error updating comedian ${comedianId}:`, error);
    return false;
  }
}

/**
 * Enrich and update a comedian's profile
 */
export async function enrichAndUpdateComedian(comedianId: number): Promise<{
  success: boolean;
  data?: EnrichedComedianData;
  error?: string;
}> {
  try {
    const enrichedData = await enrichComedianProfile(comedianId);
    if (!enrichedData) {
      return { success: false, error: "Comedian not found" };
    }

    const updated = await updateComedianWithEnrichedData(comedianId, enrichedData);
    
    return {
      success: updated,
      data: enrichedData,
    };
  } catch (error) {
    return {
      success: false,
      error: `Enrichment failed: ${error}`,
    };
  }
}

/**
 * Enrich all comedians in the database
 */
export async function enrichAllComedians(): Promise<{
  total: number;
  enriched: number;
  errors: string[];
}> {
  const db = await getDb();
  if (!db) {
    return { total: 0, enriched: 0, errors: ["Database not available"] };
  }

  const allComedians = await db.select().from(comedians);
  const results = {
    total: allComedians.length,
    enriched: 0,
    errors: [] as string[],
  };

  for (const comedian of allComedians) {
    try {
      const result = await enrichAndUpdateComedian(comedian.id);
      if (result.success) {
        results.enriched++;
      } else if (result.error) {
        results.errors.push(`${comedian.name}: ${result.error}`);
      }
      
      // Rate limiting delay
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      results.errors.push(`${comedian.name}: ${error}`);
    }
  }

  return results;
}
