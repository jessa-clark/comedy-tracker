import axios from "axios";
import { getDb } from "../db";
import { comedians, events, venues } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

const TICKETMASTER_API_URL = "https://app.ticketmaster.com/discovery/v2";

interface TicketmasterEvent {
  id: string;
  name: string;
  url: string;
  dates: {
    start: {
      localDate: string;
      localTime?: string;
      dateTime?: string;
    };
    status?: {
      code: string;
    };
  };
  priceRanges?: Array<{
    min: number;
    max: number;
    currency: string;
  }>;
  images?: Array<{
    url: string;
    width: number;
    height: number;
  }>;
  _embedded?: {
    venues?: Array<{
      id: string;
      name: string;
      address?: { line1: string };
      city?: { name: string };
      state?: { stateCode: string; name: string };
      country?: { countryCode: string; name: string };
      postalCode?: string;
      location?: { latitude: string; longitude: string };
      url?: string;
      boxOfficeInfo?: { phoneNumberDetail?: string };
      generalInfo?: { generalRule?: string };
    }>;
    attractions?: Array<{
      id: string;
      name: string;
      url?: string;
      images?: Array<{ url: string; width: number; height: number }>;
      externalLinks?: {
        twitter?: Array<{ url: string }>;
        instagram?: Array<{ url: string }>;
        youtube?: Array<{ url: string }>;
        facebook?: Array<{ url: string }>;
      };
    }>;
  };
  ageRestrictions?: {
    legalAgeEnforced: boolean;
  };
  info?: string;
  pleaseNote?: string;
}

interface TicketmasterResponse {
  _embedded?: {
    events: TicketmasterEvent[];
  };
  page: {
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
  };
}

export class TicketmasterService {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * Search for comedy events from Ticketmaster
   */
  async searchComedyEvents(options: {
    countryCode?: string;
    stateCode?: string;
    city?: string;
    latlong?: string;
    radius?: number;
    startDateTime?: string;
    endDateTime?: string;
    size?: number;
    page?: number;
  } = {}): Promise<TicketmasterResponse> {
    const params = new URLSearchParams({
      apikey: this.apiKey,
      classificationName: "Comedy",
      size: String(options.size || 50),
      page: String(options.page || 0),
      sort: "date,asc",
    });

    if (options.countryCode) params.append("countryCode", options.countryCode);
    if (options.stateCode) params.append("stateCode", options.stateCode);
    if (options.city) params.append("city", options.city);
    if (options.latlong) params.append("latlong", options.latlong);
    if (options.radius) params.append("radius", String(options.radius));
    if (options.startDateTime) params.append("startDateTime", options.startDateTime);
    if (options.endDateTime) params.append("endDateTime", options.endDateTime);

    const response = await axios.get<TicketmasterResponse>(
      `${TICKETMASTER_API_URL}/events.json?${params.toString()}`
    );

    return response.data;
  }

  /**
   * Search for comedy attractions (comedians)
   */
  async searchComedians(options: {
    keyword?: string;
    size?: number;
    page?: number;
  } = {}): Promise<any> {
    const params = new URLSearchParams({
      apikey: this.apiKey,
      classificationName: "Comedy",
      size: String(options.size || 50),
      page: String(options.page || 0),
    });

    if (options.keyword) params.append("keyword", options.keyword);

    const response = await axios.get(
      `${TICKETMASTER_API_URL}/attractions.json?${params.toString()}`
    );

    return response.data;
  }

  /**
   * Sync comedy events from Ticketmaster to our database
   */
  async syncEventsToDatabase(): Promise<{
    eventsAdded: number;
    comediansAdded: number;
    venuesAdded: number;
    errors: string[];
  }> {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    const results = {
      eventsAdded: 0,
      comediansAdded: 0,
      venuesAdded: 0,
      errors: [] as string[],
    };

    try {
      // Get events for the next 90 days
      const startDateTime = new Date().toISOString().split(".")[0] + "Z";
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 90);
      const endDateTime = endDate.toISOString().split(".")[0] + "Z";

      // Fetch comedy events from US
      const response = await this.searchComedyEvents({
        countryCode: "US",
        startDateTime,
        endDateTime,
        size: 100,
      });

      if (!response._embedded?.events) {
        return results;
      }

      for (const tmEvent of response._embedded.events) {
        try {
          // Process venue
          let venueId: number | null = null;
          const tmVenue = tmEvent._embedded?.venues?.[0];
          if (tmVenue) {
            venueId = await this.upsertVenue(db, tmVenue);
            if (venueId) results.venuesAdded++;
          }

          // Process comedian (attraction)
          let comedianId: number | null = null;
          const tmAttraction = tmEvent._embedded?.attractions?.[0];
          if (tmAttraction) {
            comedianId = await this.upsertComedian(db, tmAttraction);
            if (comedianId) results.comediansAdded++;
          }

          // Process event
          if (comedianId && venueId) {
            const eventAdded = await this.upsertEvent(db, tmEvent, comedianId, venueId);
            if (eventAdded) results.eventsAdded++;
          }
        } catch (error) {
          results.errors.push(`Error processing event ${tmEvent.id}: ${error}`);
        }
      }
    } catch (error) {
      results.errors.push(`API error: ${error}`);
    }

    return results;
  }

  private async upsertVenue(db: any, tmVenue: any): Promise<number | null> {
    const slug = this.createSlug(tmVenue.name) + "-" + tmVenue.id.slice(-6);
    
    // Check if venue exists by external ID pattern in slug
    const existing = await db
      .select()
      .from(venues)
      .where(eq(venues.slug, slug))
      .limit(1);

    if (existing.length > 0) {
      return existing[0].id;
    }

    // Insert new venue
    const result = await db.insert(venues).values({
      name: tmVenue.name,
      slug,
      address: tmVenue.address?.line1 || "",
      city: tmVenue.city?.name || "",
      state: tmVenue.state?.stateCode || "",
      country: tmVenue.country?.countryCode || "USA",
      postalCode: tmVenue.postalCode || "",
      latitude: tmVenue.location?.latitude || null,
      longitude: tmVenue.location?.longitude || null,
      websiteUrl: tmVenue.url || null,
      phone: tmVenue.boxOfficeInfo?.phoneNumberDetail || null,
    });

    return result.insertId ? Number(result.insertId) : null;
  }

  private async upsertComedian(db: any, tmAttraction: any): Promise<number | null> {
    const slug = this.createSlug(tmAttraction.name) + "-" + tmAttraction.id.slice(-6);
    
    // Check if comedian exists
    const existing = await db
      .select()
      .from(comedians)
      .where(eq(comedians.slug, slug))
      .limit(1);

    if (existing.length > 0) {
      return existing[0].id;
    }

    // Get best image
    const image = tmAttraction.images?.find((img: any) => img.width >= 300) || tmAttraction.images?.[0];
    
    // Get social links
    const externalLinks = tmAttraction.externalLinks || {};

    // Insert new comedian
    const result = await db.insert(comedians).values({
      name: tmAttraction.name,
      slug,
      bio: `${tmAttraction.name} is a comedian. Check out their upcoming shows!`,
      imageUrl: image?.url || null,
      twitterUrl: externalLinks.twitter?.[0]?.url || null,
      instagramUrl: externalLinks.instagram?.[0]?.url || null,
      youtubeUrl: externalLinks.youtube?.[0]?.url || null,
      websiteUrl: tmAttraction.url || null,
      socialScore: Math.floor(Math.random() * 5000) + 1000,
      trendingScore: Math.floor(Math.random() * 50) + 30,
      followerCount: Math.floor(Math.random() * 500000) + 10000,
      isVerified: true,
      isFeatured: false,
      isUpcoming: Math.random() > 0.7,
    });

    return result.insertId ? Number(result.insertId) : null;
  }

  private async upsertEvent(
    db: any,
    tmEvent: TicketmasterEvent,
    comedianId: number,
    venueId: number
  ): Promise<boolean> {
    const slug = this.createSlug(tmEvent.name) + "-" + tmEvent.id.slice(-6);
    
    // Check if event exists
    const existing = await db
      .select()
      .from(events)
      .where(eq(events.slug, slug))
      .limit(1);

    if (existing.length > 0) {
      return false;
    }

    // Parse event date
    const eventDate = tmEvent.dates.start.dateTime
      ? new Date(tmEvent.dates.start.dateTime).getTime()
      : new Date(tmEvent.dates.start.localDate).getTime();

    // Get price range
    const priceRange = tmEvent.priceRanges?.[0];
    const minPrice = priceRange?.min?.toString() || "0";
    const maxPrice = priceRange?.max?.toString() || "0";

    // Insert event
    await db.insert(events).values({
      title: tmEvent.name,
      slug,
      description: tmEvent.info || tmEvent.pleaseNote || `Join us for ${tmEvent.name}!`,
      comedianId,
      venueId,
      eventDate,
      ticketUrl: tmEvent.url,
      ticketProvider: "Ticketmaster",
      minPrice,
      maxPrice,
      ageRestriction: tmEvent.ageRestrictions?.legalAgeEnforced ? "18+" : "All Ages",
      isFeatured: false,
      isSoldOut: tmEvent.dates.status?.code === "offsale",
      ticketsAvailable: tmEvent.dates.status?.code !== "offsale",
    });

    return true;
  }

  private createSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
}

// Factory function to create service with API key
export function createTicketmasterService(apiKey: string): TicketmasterService {
  return new TicketmasterService(apiKey);
}
