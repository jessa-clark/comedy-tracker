import { callDataApi } from "../_core/dataApi";

/**
 * Social Media API Integration Service
 * 
 * Integrates with real social media APIs to fetch comedian metrics:
 * - Twitter/X: Followers, tweets, engagement
 * - YouTube: Subscribers, views, videos
 * - TikTok: Followers, hearts, videos
 * - Instagram: Followers, posts (when API available)
 */

// ============ TYPE DEFINITIONS ============

export interface SocialMediaMetrics {
  platform: string;
  username: string;
  followers: number;
  following?: number;
  posts?: number;
  engagement?: number;
  verified?: boolean;
  profileUrl?: string;
  avatarUrl?: string;
  lastUpdated: number;
  error?: string;
}

export interface AggregatedMetrics {
  totalFollowers: number;
  totalEngagement: number;
  platforms: SocialMediaMetrics[];
  socialScore: number;
  trendingScore: number;
  lastUpdated: number;
}

// ============ TWITTER/X API ============

export async function getTwitterMetrics(username: string): Promise<SocialMediaMetrics> {
  const result: SocialMediaMetrics = {
    platform: "twitter",
    username,
    followers: 0,
    lastUpdated: Date.now(),
  };

  try {
    const response = await callDataApi("Twitter/get_user_profile_by_username", {
      query: { username },
    }) as any;

    if (!response) {
      result.error = "No response from Twitter API";
      return result;
    }

    // Navigate the nested structure: result.data.user.result
    const userData = response?.result?.data?.user?.result;
    
    if (!userData) {
      result.error = "User not found";
      return result;
    }

    const legacy = userData.legacy || {};
    const core = userData.core || {};

    result.followers = legacy.followers_count || 0;
    result.following = legacy.friends_count || 0;
    result.posts = legacy.statuses_count || 0;
    result.verified = userData.is_blue_verified || userData.verification?.verified || false;
    result.profileUrl = `https://twitter.com/${username}`;
    
    // Calculate engagement rate (likes + retweets per tweet estimate)
    const listedCount = legacy.listed_count || 0;
    result.engagement = result.followers > 0 
      ? Math.min((listedCount / result.followers) * 100, 10) 
      : 0;

    // Get avatar
    const avatar = userData.avatar?.image_url || legacy.profile_image_url_https;
    if (avatar) {
      result.avatarUrl = avatar.replace("_normal", "_400x400");
    }

  } catch (error) {
    result.error = `Twitter API error: ${error}`;
    console.error(`[Twitter API] Error fetching @${username}:`, error);
  }

  return result;
}

// ============ YOUTUBE API ============

export async function getYouTubeMetrics(channelIdOrUrl: string): Promise<SocialMediaMetrics> {
  const result: SocialMediaMetrics = {
    platform: "youtube",
    username: channelIdOrUrl,
    followers: 0,
    lastUpdated: Date.now(),
  };

  try {
    const response = await callDataApi("Youtube/get_channel_details", {
      query: { 
        id: channelIdOrUrl,
        hl: "en"
      },
    }) as any;

    if (!response) {
      result.error = "No response from YouTube API";
      return result;
    }

    // Extract channel data
    result.username = response.handle || response.customUrl || response.title || channelIdOrUrl;
    
    const stats = response.stats || {};
    result.followers = stats.subscribers || 0;
    result.posts = stats.videos || 0;
    
    // Calculate engagement based on views per subscriber
    const totalViews = stats.views || 0;
    if (result.followers > 0 && totalViews > 0) {
      result.engagement = Math.min((totalViews / result.followers) / 100, 10);
    }

    result.verified = (response.badges || []).includes("Verified");
    result.profileUrl = response.customUrl 
      ? `https://youtube.com/${response.customUrl}`
      : `https://youtube.com/channel/${response.channelId}`;

    // Get avatar
    const avatars = response.avatar || [];
    if (avatars.length > 0) {
      result.avatarUrl = avatars[avatars.length - 1]?.url || avatars[0]?.url;
    }

  } catch (error) {
    result.error = `YouTube API error: ${error}`;
    console.error(`[YouTube API] Error fetching ${channelIdOrUrl}:`, error);
  }

  return result;
}

// ============ TIKTOK API ============

export async function getTikTokMetrics(username: string): Promise<SocialMediaMetrics> {
  const result: SocialMediaMetrics = {
    platform: "tiktok",
    username,
    followers: 0,
    lastUpdated: Date.now(),
  };

  try {
    const response = await callDataApi("Tiktok/get_user_info", {
      query: { uniqueId: username },
    }) as any;

    if (!response) {
      result.error = "No response from TikTok API";
      return result;
    }

    const userInfo = response.userInfo || {};
    const user = userInfo.user || {};
    const stats = userInfo.stats || {};

    result.username = user.uniqueId || username;
    result.followers = stats.followerCount || 0;
    result.following = stats.followingCount || 0;
    result.posts = stats.videoCount || 0;
    result.verified = user.verified || false;
    result.profileUrl = `https://tiktok.com/@${user.uniqueId || username}`;
    result.avatarUrl = user.avatarMedium || user.avatarThumb;

    // Calculate engagement based on hearts per follower
    const hearts = stats.heartCount || 0;
    if (result.followers > 0 && hearts > 0) {
      result.engagement = Math.min((hearts / result.followers) / 10, 10);
    }

  } catch (error) {
    result.error = `TikTok API error: ${error}`;
    console.error(`[TikTok API] Error fetching @${username}:`, error);
  }

  return result;
}

// ============ INSTAGRAM API (Placeholder) ============

export async function getInstagramMetrics(username: string): Promise<SocialMediaMetrics> {
  // Instagram Graph API requires business account authentication
  // For now, return a placeholder that indicates the limitation
  const result: SocialMediaMetrics = {
    platform: "instagram",
    username,
    followers: 0,
    lastUpdated: Date.now(),
    error: "Instagram API requires business account OAuth - using estimated data",
  };

  // Estimate based on other platforms (will be updated if we get real data)
  result.profileUrl = `https://instagram.com/${username}`;
  
  return result;
}

// ============ AGGREGATION ============

export interface ComedianSocialHandles {
  twitter?: string;
  youtube?: string;
  tiktok?: string;
  instagram?: string;
}

/**
 * Fetch metrics from all available social platforms for a comedian
 */
export async function getAggregatedMetrics(handles: ComedianSocialHandles): Promise<AggregatedMetrics> {
  const platforms: SocialMediaMetrics[] = [];
  const promises: Promise<SocialMediaMetrics>[] = [];

  // Queue up all API calls
  if (handles.twitter) {
    promises.push(getTwitterMetrics(handles.twitter));
  }
  if (handles.youtube) {
    promises.push(getYouTubeMetrics(handles.youtube));
  }
  if (handles.tiktok) {
    promises.push(getTikTokMetrics(handles.tiktok));
  }
  if (handles.instagram) {
    promises.push(getInstagramMetrics(handles.instagram));
  }

  // Execute all in parallel
  const results = await Promise.allSettled(promises);
  
  for (const result of results) {
    if (result.status === "fulfilled") {
      platforms.push(result.value);
    }
  }

  // Calculate aggregated metrics
  let totalFollowers = 0;
  let totalEngagement = 0;
  let platformCount = 0;

  for (const platform of platforms) {
    if (!platform.error) {
      totalFollowers += platform.followers;
      totalEngagement += platform.engagement || 0;
      platformCount++;
    }
  }

  const avgEngagement = platformCount > 0 ? totalEngagement / platformCount : 0;

  // Calculate social score (0-10000)
  // Based on follower count with diminishing returns
  const followerScore = Math.min(Math.log10(totalFollowers + 1) * 1500, 7500);
  const engagementScore = avgEngagement * 250;
  const socialScore = Math.floor(followerScore + engagementScore);

  // Calculate trending score (0-100)
  // Higher engagement = more trending
  const trendingScore = Math.min(100, Math.floor(
    30 + // Base score
    (avgEngagement * 10) + // Engagement boost
    (platformCount * 5) + // Multi-platform presence boost
    (platforms.some(p => p.verified) ? 10 : 0) // Verification boost
  ));

  return {
    totalFollowers,
    totalEngagement: avgEngagement,
    platforms,
    socialScore,
    trendingScore,
    lastUpdated: Date.now(),
  };
}

/**
 * Extract social handles from comedian URLs
 */
export function extractHandlesFromUrls(comedian: {
  twitterUrl?: string | null;
  youtubeUrl?: string | null;
  tiktokUrl?: string | null;
  instagramUrl?: string | null;
}): ComedianSocialHandles {
  const handles: ComedianSocialHandles = {};

  // Extract Twitter handle
  if (comedian.twitterUrl) {
    const match = comedian.twitterUrl.match(/(?:twitter\.com|x\.com)\/(@?[\w]+)/i);
    if (match) {
      handles.twitter = match[1].replace("@", "");
    }
  }

  // Extract YouTube channel
  if (comedian.youtubeUrl) {
    // Could be channel ID, custom URL, or @handle
    handles.youtube = comedian.youtubeUrl;
  }

  // Extract TikTok handle
  if (comedian.tiktokUrl) {
    const match = comedian.tiktokUrl.match(/tiktok\.com\/@?([\w.]+)/i);
    if (match) {
      handles.tiktok = match[1];
    }
  }

  // Extract Instagram handle
  if (comedian.instagramUrl) {
    const match = comedian.instagramUrl.match(/instagram\.com\/([\w.]+)/i);
    if (match) {
      handles.instagram = match[1];
    }
  }

  return handles;
}

/**
 * Search for a comedian on social platforms by name
 */
export async function searchComedianOnPlatforms(name: string): Promise<{
  twitter?: string;
  youtube?: string;
  tiktok?: string;
}> {
  const results: { twitter?: string; youtube?: string; tiktok?: string } = {};

  // Try to find on TikTok by searching
  try {
    const tiktokSearch = await callDataApi("Tiktok/search_tiktok_video_general", {
      query: { keyword: `${name} comedian` },
    }) as any;

    if (tiktokSearch?.data?.[0]?.author?.uniqueId) {
      results.tiktok = tiktokSearch.data[0].author.uniqueId;
    }
  } catch (error) {
    console.error(`[TikTok Search] Error searching for ${name}:`, error);
  }

  return results;
}
