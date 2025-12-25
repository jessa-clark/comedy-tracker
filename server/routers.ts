import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";

// Admin procedure - requires admin role
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

// ============ COMEDIAN ROUTER ============
const comedianRouter = router({
  list: publicProcedure
    .input(z.object({
      search: z.string().optional(),
      featured: z.boolean().optional(),
      upcoming: z.boolean().optional(),
      limit: z.number().min(1).max(100).optional(),
      offset: z.number().min(0).optional(),
      orderBy: z.enum(['name', 'socialScore', 'trendingScore', 'createdAt']).optional(),
      order: z.enum(['asc', 'desc']).optional(),
    }).optional())
    .query(async ({ input }) => {
      return db.listComedians(input);
    }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const comedian = await db.getComedianById(input.id);
      if (!comedian) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Comedian not found' });
      }
      return comedian;
    }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const comedian = await db.getComedianBySlug(input.slug);
      if (!comedian) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Comedian not found' });
      }
      return comedian;
    }),

  getFeatured: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(20).optional() }).optional())
    .query(async ({ input }) => {
      return db.getFeaturedComedians(input?.limit || 6);
    }),

  getHotlist: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(20).optional() }).optional())
    .query(async ({ input }) => {
      return db.getHotlistComedians(input?.limit || 10);
    }),

  getEvents: publicProcedure
    .input(z.object({
      comedianId: z.number(),
      startDate: z.number().optional(),
      limit: z.number().min(1).max(50).optional(),
    }))
    .query(async ({ input }) => {
      return db.listEvents({
        comedianId: input.comedianId,
        startDate: input.startDate || Date.now(),
        limit: input.limit || 20,
      });
    }),

  // Admin operations
  create: adminProcedure
    .input(z.object({
      name: z.string().min(1),
      slug: z.string().min(1),
      bio: z.string().optional(),
      imageUrl: z.string().optional(),
      websiteUrl: z.string().optional(),
      twitterUrl: z.string().optional(),
      instagramUrl: z.string().optional(),
      youtubeUrl: z.string().optional(),
      tiktokUrl: z.string().optional(),
      facebookUrl: z.string().optional(),
      podcastUrl: z.string().optional(),
      podcastName: z.string().optional(),
      newsletterUrl: z.string().optional(),
      merchUrl: z.string().optional(),
      bookingUrl: z.string().optional(),
      imdbUrl: z.string().optional(),
      wikipediaUrl: z.string().optional(),
      spotifyUrl: z.string().optional(),
      netflixUrl: z.string().optional(),
      featuredVideos: z.string().optional(), // JSON string
      hometown: z.string().optional(),
      birthYear: z.number().optional(),
      debutYear: z.number().optional(),
      genres: z.string().optional(), // JSON string
      awards: z.string().optional(), // JSON string
      specials: z.string().optional(), // JSON string
      socialScore: z.number().optional(),
      followerCount: z.number().optional(),
      trendingScore: z.number().optional(),
      isVerified: z.boolean().optional(),
      isFeatured: z.boolean().optional(),
      isUpcoming: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const id = await db.createComedian(input);
      return { id };
    }),

  update: adminProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      slug: z.string().min(1).optional(),
      bio: z.string().optional(),
      imageUrl: z.string().optional(),
      websiteUrl: z.string().optional(),
      twitterUrl: z.string().optional(),
      instagramUrl: z.string().optional(),
      youtubeUrl: z.string().optional(),
      tiktokUrl: z.string().optional(),
      facebookUrl: z.string().optional(),
      podcastUrl: z.string().optional(),
      podcastName: z.string().optional(),
      newsletterUrl: z.string().optional(),
      merchUrl: z.string().optional(),
      bookingUrl: z.string().optional(),
      imdbUrl: z.string().optional(),
      wikipediaUrl: z.string().optional(),
      spotifyUrl: z.string().optional(),
      netflixUrl: z.string().optional(),
      featuredVideos: z.string().optional(), // JSON string
      hometown: z.string().optional(),
      birthYear: z.number().optional(),
      debutYear: z.number().optional(),
      genres: z.string().optional(), // JSON string
      awards: z.string().optional(), // JSON string
      specials: z.string().optional(), // JSON string
      socialScore: z.number().optional(),
      followerCount: z.number().optional(),
      trendingScore: z.number().optional(),
      isVerified: z.boolean().optional(),
      isFeatured: z.boolean().optional(),
      isUpcoming: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateComedian(id, data);
      return { success: true };
    }),

  // Enrich comedian profile with data from social APIs
  enrich: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const { enrichAndUpdateComedian } = await import("./services/comedianEnrichment");
      return enrichAndUpdateComedian(input.id);
    }),

  // Enrich all comedians
  enrichAll: adminProcedure
    .mutation(async () => {
      const { enrichAllComedians } = await import("./services/comedianEnrichment");
      return enrichAllComedians();
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteComedian(input.id);
      return { success: true };
    }),
});

// ============ VENUE ROUTER ============
const venueRouter = router({
  list: publicProcedure
    .input(z.object({
      search: z.string().optional(),
      city: z.string().optional(),
      limit: z.number().min(1).max(100).optional(),
      offset: z.number().min(0).optional(),
    }).optional())
    .query(async ({ input }) => {
      return db.listVenues(input);
    }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const venue = await db.getVenueById(input.id);
      if (!venue) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Venue not found' });
      }
      return venue;
    }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const venue = await db.getVenueBySlug(input.slug);
      if (!venue) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Venue not found' });
      }
      return venue;
    }),

  // Admin operations
  create: adminProcedure
    .input(z.object({
      name: z.string().min(1),
      slug: z.string().min(1),
      address: z.string().optional(),
      city: z.string().min(1),
      state: z.string().optional(),
      country: z.string().optional(),
      postalCode: z.string().optional(),
      latitude: z.string(),
      longitude: z.string(),
      capacity: z.number().optional(),
      imageUrl: z.string().optional(),
      websiteUrl: z.string().optional(),
      phone: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const id = await db.createVenue(input);
      return { id };
    }),

  update: adminProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      slug: z.string().min(1).optional(),
      address: z.string().optional(),
      city: z.string().min(1).optional(),
      state: z.string().optional(),
      country: z.string().optional(),
      postalCode: z.string().optional(),
      latitude: z.string().optional(),
      longitude: z.string().optional(),
      capacity: z.number().optional(),
      imageUrl: z.string().optional(),
      websiteUrl: z.string().optional(),
      phone: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateVenue(id, data);
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteVenue(input.id);
      return { success: true };
    }),
});

// ============ EVENT ROUTER ============
const eventRouter = router({
  list: publicProcedure
    .input(z.object({
      search: z.string().optional(),
      comedianId: z.number().optional(),
      venueId: z.number().optional(),
      startDate: z.number().optional(),
      endDate: z.number().optional(),
      featured: z.boolean().optional(),
      status: z.enum(['scheduled', 'cancelled', 'postponed', 'completed']).optional(),
      limit: z.number().min(1).max(100).optional(),
      offset: z.number().min(0).optional(),
    }).optional())
    .query(async ({ input }) => {
      return db.listEvents(input);
    }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const result = await db.getEventWithDetails(input.id);
      if (!result) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Event not found' });
      }
      return result;
    }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const event = await db.getEventBySlug(input.slug);
      if (!event) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Event not found' });
      }
      // Get full details
      return db.getEventWithDetails(event.id);
    }),

  getUpcoming: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(50).optional() }).optional())
    .query(async ({ input }) => {
      return db.getUpcomingEvents(input?.limit || 10);
    }),

  getFeatured: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(20).optional() }).optional())
    .query(async ({ input }) => {
      return db.getFeaturedEvents(input?.limit || 6);
    }),

  getNearby: publicProcedure
    .input(z.object({
      latitude: z.number(),
      longitude: z.number(),
      radiusMiles: z.number().min(1).max(500),
      startDate: z.number().optional(),
      endDate: z.number().optional(),
      comedianId: z.number().optional(),
      limit: z.number().min(1).max(100).optional(),
      offset: z.number().min(0).optional(),
    }))
    .query(async ({ input }) => {
      return db.getEventsNearLocation(
        input.latitude,
        input.longitude,
        input.radiusMiles,
        {
          startDate: input.startDate,
          endDate: input.endDate,
          comedianId: input.comedianId,
          limit: input.limit || 20,
          offset: input.offset,
        }
      );
    }),

  // Admin operations
  create: adminProcedure
    .input(z.object({
      title: z.string().min(1),
      slug: z.string().min(1),
      description: z.string().optional(),
      comedianId: z.number(),
      venueId: z.number(),
      eventDate: z.number(),
      doorsOpen: z.number().optional(),
      endTime: z.number().optional(),
      ticketUrl: z.string().optional(),
      ticketProvider: z.string().optional(),
      minPrice: z.string().optional(),
      maxPrice: z.string().optional(),
      ticketsAvailable: z.boolean().optional(),
      isSoldOut: z.boolean().optional(),
      imageUrl: z.string().optional(),
      ageRestriction: z.string().optional(),
      status: z.enum(['scheduled', 'cancelled', 'postponed', 'completed']).optional(),
      isFeatured: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const id = await db.createEvent(input);
      return { id };
    }),

  update: adminProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).optional(),
      slug: z.string().min(1).optional(),
      description: z.string().optional(),
      comedianId: z.number().optional(),
      venueId: z.number().optional(),
      eventDate: z.number().optional(),
      doorsOpen: z.number().optional(),
      endTime: z.number().optional(),
      ticketUrl: z.string().optional(),
      ticketProvider: z.string().optional(),
      minPrice: z.string().optional(),
      maxPrice: z.string().optional(),
      ticketsAvailable: z.boolean().optional(),
      isSoldOut: z.boolean().optional(),
      imageUrl: z.string().optional(),
      ageRestriction: z.string().optional(),
      status: z.enum(['scheduled', 'cancelled', 'postponed', 'completed']).optional(),
      isFeatured: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateEvent(id, data);
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteEvent(input.id);
      return { success: true };
    }),
});

// ============ USER ROUTER ============
const userRouter = router({
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    return db.getUserById(ctx.user.id);
  }),

  updateLocation: protectedProcedure
    .input(z.object({
      latitude: z.string(),
      longitude: z.string(),
      city: z.string().optional(),
      state: z.string().optional(),
      country: z.string().optional(),
      searchRadius: z.number().min(1).max(500).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      await db.updateUserLocation(ctx.user.id, input);
      return { success: true };
    }),

  updateNotificationPrefs: protectedProcedure
    .input(z.object({
      emailNotifications: z.boolean().optional(),
      pushNotifications: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      await db.updateUserNotificationPrefs(ctx.user.id, input);
      return { success: true };
    }),

  // Follow operations
  getFollows: protectedProcedure.query(async ({ ctx }) => {
    return db.getUserFollows(ctx.user.id);
  }),

  follow: protectedProcedure
    .input(z.object({ comedianId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.followComedian(ctx.user.id, input.comedianId);
      return { success: true };
    }),

  unfollow: protectedProcedure
    .input(z.object({ comedianId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.unfollowComedian(ctx.user.id, input.comedianId);
      return { success: true };
    }),

  isFollowing: protectedProcedure
    .input(z.object({ comedianId: z.number() }))
    .query(async ({ ctx, input }) => {
      return db.isFollowingComedian(ctx.user.id, input.comedianId);
    }),

  getFollowedEvents: protectedProcedure
    .input(z.object({
      startDate: z.number().optional(),
      limit: z.number().min(1).max(50).optional(),
    }).optional())
    .query(async ({ ctx, input }) => {
      return db.getEventsForFollowedComedians(ctx.user.id, input);
    }),

  // Ticket purchases
  getTicketPurchases: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).optional(),
      offset: z.number().min(0).optional(),
    }).optional())
    .query(async ({ ctx, input }) => {
      return db.getUserTicketPurchases(ctx.user.id, input);
    }),

  recordTicketPurchase: protectedProcedure
    .input(z.object({
      eventId: z.number(),
      quantity: z.number().min(1).optional(),
      totalPrice: z.string().optional(),
      ticketProvider: z.string().optional(),
      confirmationCode: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const id = await db.createTicketPurchase({
        userId: ctx.user.id,
        eventId: input.eventId,
        purchaseDate: Date.now(),
        quantity: input.quantity || 1,
        totalPrice: input.totalPrice,
        ticketProvider: input.ticketProvider,
        confirmationCode: input.confirmationCode,
      });
      return { id };
    }),

  // Notifications
  getNotifications: protectedProcedure
    .input(z.object({
      unreadOnly: z.boolean().optional(),
      limit: z.number().min(1).max(100).optional(),
      offset: z.number().min(0).optional(),
    }).optional())
    .query(async ({ ctx, input }) => {
      return db.getUserNotifications(ctx.user.id, input);
    }),

  getUnreadNotificationCount: protectedProcedure.query(async ({ ctx }) => {
    return db.getUnreadNotificationCount(ctx.user.id);
  }),

  markNotificationRead: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.markNotificationRead(input.id, ctx.user.id);
      return { success: true };
    }),

  markAllNotificationsRead: protectedProcedure.mutation(async ({ ctx }) => {
    await db.markAllNotificationsRead(ctx.user.id);
    return { success: true };
  }),

  // Event reminders
  getEventReminders: protectedProcedure.query(async ({ ctx }) => {
    return db.getUserEventReminders(ctx.user.id);
  }),

  createEventReminder: protectedProcedure
    .input(z.object({
      eventId: z.number(),
      reminderDate: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      const id = await db.createEventReminder({
        userId: ctx.user.id,
        eventId: input.eventId,
        reminderDate: input.reminderDate,
      });
      return { id };
    }),

  deleteEventReminder: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.deleteEventReminder(input.id, ctx.user.id);
      return { success: true };
    }),
});

// ============ ADMIN ROUTER ============
const adminRouter = router({
  getStats: adminProcedure.query(async () => {
    return db.getAdminStats();
  }),

  // Bulk operations for seeding/management
  bulkCreateComedians: adminProcedure
    .input(z.array(z.object({
      name: z.string().min(1),
      slug: z.string().min(1),
      bio: z.string().optional(),
      imageUrl: z.string().optional(),
      websiteUrl: z.string().optional(),
      twitterUrl: z.string().optional(),
      instagramUrl: z.string().optional(),
      youtubeUrl: z.string().optional(),
      tiktokUrl: z.string().optional(),
      socialScore: z.number().optional(),
      followerCount: z.number().optional(),
      trendingScore: z.number().optional(),
      isVerified: z.boolean().optional(),
      isFeatured: z.boolean().optional(),
      isUpcoming: z.boolean().optional(),
    })))
    .mutation(async ({ input }) => {
      const ids = [];
      for (const comedian of input) {
        const id = await db.createComedian(comedian);
        ids.push(id);
      }
      return { ids };
    }),

  bulkCreateVenues: adminProcedure
    .input(z.array(z.object({
      name: z.string().min(1),
      slug: z.string().min(1),
      address: z.string().optional(),
      city: z.string().min(1),
      state: z.string().optional(),
      country: z.string().optional(),
      postalCode: z.string().optional(),
      latitude: z.string(),
      longitude: z.string(),
      capacity: z.number().optional(),
      imageUrl: z.string().optional(),
      websiteUrl: z.string().optional(),
      phone: z.string().optional(),
    })))
    .mutation(async ({ input }) => {
      const ids = [];
      for (const venue of input) {
        const id = await db.createVenue(venue);
        ids.push(id);
      }
      return { ids };
    }),

  bulkCreateEvents: adminProcedure
    .input(z.array(z.object({
      title: z.string().min(1),
      slug: z.string().min(1),
      description: z.string().optional(),
      comedianId: z.number(),
      venueId: z.number(),
      eventDate: z.number(),
      doorsOpen: z.number().optional(),
      endTime: z.number().optional(),
      ticketUrl: z.string().optional(),
      ticketProvider: z.string().optional(),
      minPrice: z.string().optional(),
      maxPrice: z.string().optional(),
      ticketsAvailable: z.boolean().optional(),
      isSoldOut: z.boolean().optional(),
      imageUrl: z.string().optional(),
      ageRestriction: z.string().optional(),
      status: z.enum(['scheduled', 'cancelled', 'postponed', 'completed']).optional(),
      isFeatured: z.boolean().optional(),
    })))
    .mutation(async ({ input }) => {
      const ids = [];
      for (const event of input) {
        const id = await db.createEvent(event);
        ids.push(id);
      }
      return { ids };
    }),
});

// ============ AUTOMATION ROUTER ============
import { createSchedulerService } from "./services/scheduler";
import { createTicketmasterService } from "./services/ticketmaster";
import { createSocialMediaService } from "./services/socialMedia";
import { getTwitterMetrics, getYouTubeMetrics, getTikTokMetrics, getAggregatedMetrics } from "./services/socialMediaApis";

const automationRouter = router({
  // Get job status
  getJobStatus: adminProcedure.query(async () => {
    const scheduler = createSchedulerService(process.env.TICKETMASTER_API_KEY);
    return scheduler.getJobStatus();
  }),

  // Manually trigger event sync
  syncEvents: adminProcedure.mutation(async () => {
    const apiKey = process.env.TICKETMASTER_API_KEY;
    if (!apiKey) {
      throw new TRPCError({
        code: 'PRECONDITION_FAILED',
        message: 'Ticketmaster API key not configured. Please add TICKETMASTER_API_KEY in Settings > Secrets.',
      });
    }
    const scheduler = createSchedulerService(apiKey);
    return scheduler.forceRunJob('eventSync');
  }),

  // Manually trigger social score update
  updateSocialScores: adminProcedure.mutation(async () => {
    const scheduler = createSchedulerService();
    return scheduler.forceRunJob('socialUpdate');
  }),

  // Manually trigger notification job
  sendNotifications: adminProcedure.mutation(async () => {
    const scheduler = createSchedulerService();
    return scheduler.forceRunJob('notifications');
  }),

  // Run all due jobs
  runAllDueJobs: adminProcedure.mutation(async () => {
    const scheduler = createSchedulerService(process.env.TICKETMASTER_API_KEY);
    return scheduler.runDueJobs();
  }),

  // Get trending comedians from social service
  getTrending: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(20).optional() }).optional())
    .query(async ({ input }) => {
      const socialService = createSocialMediaService();
      return socialService.getTopTrending(input?.limit || 10);
    }),

  // Fetch Twitter metrics for a username
  getTwitterMetrics: adminProcedure
    .input(z.object({ username: z.string() }))
    .query(async ({ input }) => {
      return getTwitterMetrics(input.username);
    }),

  // Fetch YouTube metrics for a channel
  getYouTubeMetrics: adminProcedure
    .input(z.object({ channelId: z.string() }))
    .query(async ({ input }) => {
      return getYouTubeMetrics(input.channelId);
    }),

  // Fetch TikTok metrics for a username
  getTikTokMetrics: adminProcedure
    .input(z.object({ username: z.string() }))
    .query(async ({ input }) => {
      return getTikTokMetrics(input.username);
    }),

  // Fetch aggregated metrics for a comedian
  getComedianSocialMetrics: adminProcedure
    .input(z.object({
      twitter: z.string().optional(),
      youtube: z.string().optional(),
      tiktok: z.string().optional(),
      instagram: z.string().optional(),
    }))
    .query(async ({ input }) => {
      return getAggregatedMetrics(input);
    }),

  // Update a single comedian's social scores
  updateComedianScore: adminProcedure
    .input(z.object({ comedianId: z.number() }))
    .mutation(async ({ input }) => {
      const socialService = createSocialMediaService();
      const result = await socialService.updateComedianScore(input.comedianId);
      if (!result) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Comedian not found' });
      }
      return result;
    }),
});

// ============ COMEDIAN PORTAL ROUTER ============
// Self-service portal for comedians to manage their profiles (like IMDb Pro)
const comedianPortalRouter = router({
  // Search for unclaimed profiles
  searchUnclaimed: protectedProcedure
    .input(z.object({ search: z.string().min(2) }))
    .query(async ({ input }) => {
      return db.searchUnclaimedComedians(input.search);
    }),

  // Submit a claim request for a profile
  submitClaim: protectedProcedure
    .input(z.object({
      comedianId: z.number(),
      verificationMethod: z.enum(['social_media', 'email', 'document']),
      verificationProof: z.string(),
      contactEmail: z.string().email(),
      contactPhone: z.string().optional(),
      managementCompany: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Check if user already has a claimed profile
      const existingProfile = await db.getComedianByOwnerId(ctx.user.id);
      if (existingProfile) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'You already have a claimed profile' });
      }

      // Check if comedian exists and is not already claimed
      const comedian = await db.getComedianById(input.comedianId);
      if (!comedian) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Comedian not found' });
      }
      if (comedian.isClaimedProfile) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'This profile has already been claimed' });
      }

      const id = await db.createProfileClaimRequest({
        userId: ctx.user.id,
        comedianId: input.comedianId,
        verificationMethod: input.verificationMethod,
        verificationProof: input.verificationProof,
        contactEmail: input.contactEmail,
        contactPhone: input.contactPhone || null,
        managementCompany: input.managementCompany || null,
      });

      return { id, message: 'Claim request submitted successfully. We will review it shortly.' };
    }),

  // Get user's claim requests
  getMyClaims: protectedProcedure.query(async ({ ctx }) => {
    return db.getProfileClaimRequestsByUser(ctx.user.id);
  }),

  // Get user's claimed profile (if any)
  getMyProfile: protectedProcedure.query(async ({ ctx }) => {
    return db.getComedianByOwnerId(ctx.user.id);
  }),

  // Update own profile (for claimed profiles only)
  updateMyProfile: protectedProcedure
    .input(z.object({
      bio: z.string().optional(),
      imageUrl: z.string().optional(),
      websiteUrl: z.string().optional(),
      twitterUrl: z.string().optional(),
      instagramUrl: z.string().optional(),
      youtubeUrl: z.string().optional(),
      tiktokUrl: z.string().optional(),
      facebookUrl: z.string().optional(),
      podcastUrl: z.string().optional(),
      podcastName: z.string().optional(),
      podcastAppleUrl: z.string().optional(),
      podcastSpotifyUrl: z.string().optional(),
      podcastRssUrl: z.string().optional(),
      podcastDescription: z.string().optional(),
      books: z.string().optional(), // JSON string
      newsletterUrl: z.string().optional(),
      merchUrl: z.string().optional(),
      bookingUrl: z.string().optional(),
      imdbUrl: z.string().optional(),
      wikipediaUrl: z.string().optional(),
      spotifyUrl: z.string().optional(),
      netflixUrl: z.string().optional(),
      patreonUrl: z.string().optional(),
      coursesUrl: z.string().optional(),
      actingCredits: z.string().optional(), // JSON string
      writingCredits: z.string().optional(), // JSON string
      featuredVideos: z.string().optional(), // JSON string
      hometown: z.string().optional(),
      birthYear: z.number().optional(),
      debutYear: z.number().optional(),
      genres: z.string().optional(), // JSON string
      awards: z.string().optional(), // JSON string
      specials: z.string().optional(), // JSON string
      tvSpecials: z.string().optional(), // JSON string
    }))
    .mutation(async ({ ctx, input }) => {
      const myProfile = await db.getComedianByOwnerId(ctx.user.id);
      if (!myProfile) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'You do not have a claimed profile' });
      }

      const result = await db.updateComedianAsOwner(myProfile.id, ctx.user.id, input);
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error });
      }

      return { success: true };
    }),

  // Get profile edit history
  getEditHistory: protectedProcedure.query(async ({ ctx }) => {
    const myProfile = await db.getComedianByOwnerId(ctx.user.id);
    if (!myProfile) {
      return [];
    }
    return db.getProfileEditHistory(myProfile.id);
  }),

  // Admin: Get pending claims
  getPendingClaims: adminProcedure.query(async () => {
    return db.getPendingProfileClaimRequests();
  }),

  // Admin: Approve a claim
  approveClaim: adminProcedure
    .input(z.object({ claimId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const success = await db.approveProfileClaim(input.claimId, ctx.user.id);
      if (!success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Could not approve claim' });
      }
      return { success: true };
    }),

  // Admin: Reject a claim
  rejectClaim: adminProcedure
    .input(z.object({ claimId: z.number(), notes: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      const success = await db.rejectProfileClaim(input.claimId, ctx.user.id, input.notes);
      if (!success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Could not reject claim' });
      }
      return { success: true };
    }),

  // Admin: Get all claimed profiles
  getClaimedProfiles: adminProcedure.query(async () => {
    return db.getClaimedProfiles();
  }),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  comedian: comedianRouter,
  venue: venueRouter,
  event: eventRouter,
  user: userRouter,
  admin: adminRouter,
  automation: automationRouter,
  comedianPortal: comedianPortalRouter,
});

export type AppRouter = typeof appRouter;
