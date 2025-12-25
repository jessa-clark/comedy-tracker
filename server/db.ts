import { eq, and, desc, asc, like, sql, gte, lte, or, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  InsertComedian, comedians, Comedian,
  InsertVenue, venues, Venue,
  InsertEvent, events, Event,
  InsertUserFollow, userFollows,
  InsertTicketPurchase, ticketPurchases,
  InsertNotification, notifications,
  InsertEventReminder, eventReminders,
  InsertProfileClaimRequest, profileClaimRequests,
  InsertComedianProfileEdit, comedianProfileEdits,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER OPERATIONS ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserLocation(userId: number, location: {
  latitude: string;
  longitude: string;
  city?: string;
  state?: string;
  country?: string;
  searchRadius?: number;
}) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set(location).where(eq(users.id, userId));
}

export async function updateUserNotificationPrefs(userId: number, prefs: {
  emailNotifications?: boolean;
  pushNotifications?: boolean;
}) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set(prefs).where(eq(users.id, userId));
}

// ============ COMEDIAN OPERATIONS ============

export async function createComedian(comedian: InsertComedian) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(comedians).values(comedian);
  return result[0].insertId;
}

export async function updateComedian(id: number, comedian: Partial<InsertComedian>) {
  const db = await getDb();
  if (!db) return;
  await db.update(comedians).set(comedian).where(eq(comedians.id, id));
}

export async function deleteComedian(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(comedians).where(eq(comedians.id, id));
}

export async function getComedianById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(comedians).where(eq(comedians.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getComedianBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(comedians).where(eq(comedians.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function listComedians(options?: {
  search?: string;
  featured?: boolean;
  upcoming?: boolean;
  limit?: number;
  offset?: number;
  orderBy?: 'name' | 'socialScore' | 'trendingScore' | 'createdAt';
  order?: 'asc' | 'desc';
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];
  if (options?.search) {
    conditions.push(like(comedians.name, `%${options.search}%`));
  }
  if (options?.featured) {
    conditions.push(eq(comedians.isFeatured, true));
  }
  if (options?.upcoming) {
    conditions.push(eq(comedians.isUpcoming, true));
  }

  let query = db.select().from(comedians);
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as typeof query;
  }

  // Order by
  const orderField = options?.orderBy || 'name';
  const orderDir = options?.order || 'asc';
  if (orderField === 'name') {
    query = query.orderBy(orderDir === 'asc' ? asc(comedians.name) : desc(comedians.name)) as typeof query;
  } else if (orderField === 'socialScore') {
    query = query.orderBy(orderDir === 'asc' ? asc(comedians.socialScore) : desc(comedians.socialScore)) as typeof query;
  } else if (orderField === 'trendingScore') {
    query = query.orderBy(orderDir === 'asc' ? asc(comedians.trendingScore) : desc(comedians.trendingScore)) as typeof query;
  } else {
    query = query.orderBy(orderDir === 'asc' ? asc(comedians.createdAt) : desc(comedians.createdAt)) as typeof query;
  }

  if (options?.limit) {
    query = query.limit(options.limit) as typeof query;
  }
  if (options?.offset) {
    query = query.offset(options.offset) as typeof query;
  }

  return query;
}

export async function getHotlistComedians(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(comedians)
    .where(eq(comedians.isUpcoming, true))
    .orderBy(desc(comedians.trendingScore), desc(comedians.socialScore))
    .limit(limit);
}

export async function getFeaturedComedians(limit: number = 6) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(comedians)
    .where(eq(comedians.isFeatured, true))
    .orderBy(desc(comedians.socialScore))
    .limit(limit);
}

// ============ VENUE OPERATIONS ============

export async function createVenue(venue: InsertVenue) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(venues).values(venue);
  return result[0].insertId;
}

export async function updateVenue(id: number, venue: Partial<InsertVenue>) {
  const db = await getDb();
  if (!db) return;
  await db.update(venues).set(venue).where(eq(venues.id, id));
}

export async function deleteVenue(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(venues).where(eq(venues.id, id));
}

export async function getVenueById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(venues).where(eq(venues.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getVenueBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(venues).where(eq(venues.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function listVenues(options?: {
  search?: string;
  city?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];
  if (options?.search) {
    conditions.push(or(
      like(venues.name, `%${options.search}%`),
      like(venues.city, `%${options.search}%`)
    ));
  }
  if (options?.city) {
    conditions.push(eq(venues.city, options.city));
  }

  let query = db.select().from(venues);
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as typeof query;
  }
  query = query.orderBy(asc(venues.name)) as typeof query;

  if (options?.limit) {
    query = query.limit(options.limit) as typeof query;
  }
  if (options?.offset) {
    query = query.offset(options.offset) as typeof query;
  }

  return query;
}

// ============ EVENT OPERATIONS ============

export async function createEvent(event: InsertEvent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(events).values(event);
  return result[0].insertId;
}

export async function updateEvent(id: number, event: Partial<InsertEvent>) {
  const db = await getDb();
  if (!db) return;
  await db.update(events).set(event).where(eq(events.id, id));
}

export async function deleteEvent(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(events).where(eq(events.id, id));
}

export async function getEventById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(events).where(eq(events.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getEventBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(events).where(eq(events.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getEventWithDetails(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select({
    event: events,
    comedian: comedians,
    venue: venues,
  })
    .from(events)
    .leftJoin(comedians, eq(events.comedianId, comedians.id))
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(eq(events.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function listEvents(options?: {
  search?: string;
  comedianId?: number;
  venueId?: number;
  startDate?: number;
  endDate?: number;
  featured?: boolean;
  status?: 'scheduled' | 'cancelled' | 'postponed' | 'completed';
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];
  if (options?.search) {
    conditions.push(like(events.title, `%${options.search}%`));
  }
  if (options?.comedianId) {
    conditions.push(eq(events.comedianId, options.comedianId));
  }
  if (options?.venueId) {
    conditions.push(eq(events.venueId, options.venueId));
  }
  if (options?.startDate) {
    conditions.push(gte(events.eventDate, options.startDate));
  }
  if (options?.endDate) {
    conditions.push(lte(events.eventDate, options.endDate));
  }
  if (options?.featured) {
    conditions.push(eq(events.isFeatured, true));
  }
  if (options?.status) {
    conditions.push(eq(events.status, options.status));
  }

  let query = db.select({
    event: events,
    comedian: comedians,
    venue: venues,
  })
    .from(events)
    .leftJoin(comedians, eq(events.comedianId, comedians.id))
    .leftJoin(venues, eq(events.venueId, venues.id));

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as typeof query;
  }
  query = query.orderBy(asc(events.eventDate)) as typeof query;

  if (options?.limit) {
    query = query.limit(options.limit) as typeof query;
  }
  if (options?.offset) {
    query = query.offset(options.offset) as typeof query;
  }

  return query;
}

export async function getUpcomingEvents(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];
  const now = Date.now();

  return db.select({
    event: events,
    comedian: comedians,
    venue: venues,
  })
    .from(events)
    .leftJoin(comedians, eq(events.comedianId, comedians.id))
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(and(
      gte(events.eventDate, now),
      eq(events.status, 'scheduled')
    ))
    .orderBy(asc(events.eventDate))
    .limit(limit);
}

export async function getFeaturedEvents(limit: number = 6) {
  const db = await getDb();
  if (!db) return [];
  const now = Date.now();

  return db.select({
    event: events,
    comedian: comedians,
    venue: venues,
  })
    .from(events)
    .leftJoin(comedians, eq(events.comedianId, comedians.id))
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(and(
      gte(events.eventDate, now),
      eq(events.status, 'scheduled'),
      eq(events.isFeatured, true)
    ))
    .orderBy(asc(events.eventDate))
    .limit(limit);
}

// Haversine formula for distance calculation (in miles)
export async function getEventsNearLocation(
  latitude: number,
  longitude: number,
  radiusMiles: number,
  options?: {
    startDate?: number;
    endDate?: number;
    comedianId?: number;
    limit?: number;
    offset?: number;
  }
) {
  const db = await getDb();
  if (!db) return [];

  const now = Date.now();
  const conditions = [
    gte(events.eventDate, options?.startDate || now),
    eq(events.status, 'scheduled'),
  ];

  if (options?.endDate) {
    conditions.push(lte(events.eventDate, options.endDate));
  }
  if (options?.comedianId) {
    conditions.push(eq(events.comedianId, options.comedianId));
  }

  // Using Haversine formula in SQL
  const distanceFormula = sql`(
    3959 * acos(
      cos(radians(${latitude})) * cos(radians(${venues.latitude})) *
      cos(radians(${venues.longitude}) - radians(${longitude})) +
      sin(radians(${latitude})) * sin(radians(${venues.latitude}))
    )
  )`;

  let query = db.select({
    event: events,
    comedian: comedians,
    venue: venues,
    distance: distanceFormula,
  })
    .from(events)
    .leftJoin(comedians, eq(events.comedianId, comedians.id))
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(and(...conditions))
    .having(sql`${distanceFormula} <= ${radiusMiles}`)
    .orderBy(asc(events.eventDate));

  if (options?.limit) {
    query = query.limit(options.limit) as typeof query;
  }
  if (options?.offset) {
    query = query.offset(options.offset) as typeof query;
  }

  return query;
}

// ============ USER FOLLOWS OPERATIONS ============

export async function followComedian(userId: number, comedianId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if already following
  const existing = await db.select().from(userFollows)
    .where(and(eq(userFollows.userId, userId), eq(userFollows.comedianId, comedianId)))
    .limit(1);

  if (existing.length > 0) return existing[0].id;

  const result = await db.insert(userFollows).values({ userId, comedianId });
  return result[0].insertId;
}

export async function unfollowComedian(userId: number, comedianId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(userFollows).where(
    and(eq(userFollows.userId, userId), eq(userFollows.comedianId, comedianId))
  );
}

export async function getUserFollows(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select({
    follow: userFollows,
    comedian: comedians,
  })
    .from(userFollows)
    .leftJoin(comedians, eq(userFollows.comedianId, comedians.id))
    .where(eq(userFollows.userId, userId))
    .orderBy(desc(userFollows.createdAt));
}

export async function isFollowingComedian(userId: number, comedianId: number) {
  const db = await getDb();
  if (!db) return false;

  const result = await db.select().from(userFollows)
    .where(and(eq(userFollows.userId, userId), eq(userFollows.comedianId, comedianId)))
    .limit(1);

  return result.length > 0;
}

export async function getFollowedComedianIds(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const result = await db.select({ comedianId: userFollows.comedianId })
    .from(userFollows)
    .where(eq(userFollows.userId, userId));

  return result.map(r => r.comedianId);
}

export async function getEventsForFollowedComedians(userId: number, options?: {
  startDate?: number;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  const followedIds = await getFollowedComedianIds(userId);
  if (followedIds.length === 0) return [];

  const now = Date.now();
  return db.select({
    event: events,
    comedian: comedians,
    venue: venues,
  })
    .from(events)
    .leftJoin(comedians, eq(events.comedianId, comedians.id))
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(and(
      inArray(events.comedianId, followedIds),
      gte(events.eventDate, options?.startDate || now),
      eq(events.status, 'scheduled')
    ))
    .orderBy(asc(events.eventDate))
    .limit(options?.limit || 20);
}

// ============ TICKET PURCHASE OPERATIONS ============

export async function createTicketPurchase(purchase: InsertTicketPurchase) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(ticketPurchases).values(purchase);
  return result[0].insertId;
}

export async function getUserTicketPurchases(userId: number, options?: {
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select({
    purchase: ticketPurchases,
    event: events,
    comedian: comedians,
    venue: venues,
  })
    .from(ticketPurchases)
    .leftJoin(events, eq(ticketPurchases.eventId, events.id))
    .leftJoin(comedians, eq(events.comedianId, comedians.id))
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(eq(ticketPurchases.userId, userId))
    .orderBy(desc(ticketPurchases.purchaseDate));

  if (options?.limit) {
    query = query.limit(options.limit) as typeof query;
  }
  if (options?.offset) {
    query = query.offset(options.offset) as typeof query;
  }

  return query;
}

// ============ NOTIFICATION OPERATIONS ============

export async function createNotification(notification: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(notifications).values(notification);
  return result[0].insertId;
}

export async function getUserNotifications(userId: number, options?: {
  unreadOnly?: boolean;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(notifications.userId, userId)];
  if (options?.unreadOnly) {
    conditions.push(eq(notifications.isRead, false));
  }

  let query = db.select().from(notifications)
    .where(and(...conditions))
    .orderBy(desc(notifications.createdAt));

  if (options?.limit) {
    query = query.limit(options.limit) as typeof query;
  }
  if (options?.offset) {
    query = query.offset(options.offset) as typeof query;
  }

  return query;
}

export async function markNotificationRead(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications)
    .set({ isRead: true })
    .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
}

export async function markAllNotificationsRead(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.userId, userId));
}

export async function getUnreadNotificationCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;

  const result = await db.select({ count: sql<number>`count(*)` })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));

  return result[0]?.count || 0;
}

// ============ EVENT REMINDER OPERATIONS ============

export async function createEventReminder(reminder: InsertEventReminder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(eventReminders).values(reminder);
  return result[0].insertId;
}

export async function getUserEventReminders(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select({
    reminder: eventReminders,
    event: events,
    comedian: comedians,
    venue: venues,
  })
    .from(eventReminders)
    .leftJoin(events, eq(eventReminders.eventId, events.id))
    .leftJoin(comedians, eq(events.comedianId, comedians.id))
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(eq(eventReminders.userId, userId))
    .orderBy(asc(eventReminders.reminderDate));
}

export async function deleteEventReminder(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(eventReminders).where(
    and(eq(eventReminders.id, id), eq(eventReminders.userId, userId))
  );
}

// ============ ADMIN STATS ============

export async function getAdminStats() {
  const db = await getDb();
  if (!db) return null;

  const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
  const [comedianCount] = await db.select({ count: sql<number>`count(*)` }).from(comedians);
  const [eventCount] = await db.select({ count: sql<number>`count(*)` }).from(events);
  const [venueCount] = await db.select({ count: sql<number>`count(*)` }).from(venues);

  const now = Date.now();
  const [upcomingEventCount] = await db.select({ count: sql<number>`count(*)` })
    .from(events)
    .where(and(gte(events.eventDate, now), eq(events.status, 'scheduled')));

  return {
    users: userCount?.count || 0,
    comedians: comedianCount?.count || 0,
    events: eventCount?.count || 0,
    venues: venueCount?.count || 0,
    upcomingEvents: upcomingEventCount?.count || 0,
  };
}


// ============ PROFILE CLAIM OPERATIONS ============

export async function createProfileClaimRequest(claim: InsertProfileClaimRequest) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(profileClaimRequests).values(claim);
  return result[0].insertId;
}

export async function getProfileClaimRequestById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(profileClaimRequests).where(eq(profileClaimRequests.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getProfileClaimRequestsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    claim: profileClaimRequests,
    comedian: comedians,
  })
    .from(profileClaimRequests)
    .leftJoin(comedians, eq(profileClaimRequests.comedianId, comedians.id))
    .where(eq(profileClaimRequests.userId, userId))
    .orderBy(desc(profileClaimRequests.createdAt));
}

export async function getPendingProfileClaimRequests() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    claim: profileClaimRequests,
    comedian: comedians,
    user: users,
  })
    .from(profileClaimRequests)
    .leftJoin(comedians, eq(profileClaimRequests.comedianId, comedians.id))
    .leftJoin(users, eq(profileClaimRequests.userId, users.id))
    .where(eq(profileClaimRequests.status, 'pending'))
    .orderBy(asc(profileClaimRequests.createdAt));
}

export async function updateProfileClaimRequest(id: number, data: Partial<InsertProfileClaimRequest>) {
  const db = await getDb();
  if (!db) return;
  await db.update(profileClaimRequests).set(data).where(eq(profileClaimRequests.id, id));
}

export async function approveProfileClaim(claimId: number, adminId: number) {
  const db = await getDb();
  if (!db) return false;

  const claim = await getProfileClaimRequestById(claimId);
  if (!claim || claim.status !== 'pending') return false;

  // Update claim status
  await db.update(profileClaimRequests).set({
    status: 'approved',
    reviewedBy: adminId,
    reviewedAt: new Date(),
  }).where(eq(profileClaimRequests.id, claimId));

  // Update comedian profile to link to user
  await db.update(comedians).set({
    ownerId: claim.userId,
    isClaimedProfile: true,
    claimVerifiedAt: new Date(),
  }).where(eq(comedians.id, claim.comedianId));

  return true;
}

export async function rejectProfileClaim(claimId: number, adminId: number, notes?: string) {
  const db = await getDb();
  if (!db) return false;

  await db.update(profileClaimRequests).set({
    status: 'rejected',
    reviewedBy: adminId,
    reviewedAt: new Date(),
    verificationNotes: notes,
  }).where(eq(profileClaimRequests.id, claimId));

  return true;
}

export async function getComedianByOwnerId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(comedians).where(eq(comedians.ownerId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getClaimedProfiles() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    comedian: comedians,
    owner: users,
  })
    .from(comedians)
    .leftJoin(users, eq(comedians.ownerId, users.id))
    .where(eq(comedians.isClaimedProfile, true))
    .orderBy(desc(comedians.claimVerifiedAt));
}

// ============ COMEDIAN PROFILE EDIT AUDIT LOG ============

export async function logProfileEdit(edit: InsertComedianProfileEdit) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(comedianProfileEdits).values(edit);
  return result[0].insertId;
}

export async function getProfileEditHistory(comedianId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    edit: comedianProfileEdits,
    user: users,
  })
    .from(comedianProfileEdits)
    .leftJoin(users, eq(comedianProfileEdits.userId, users.id))
    .where(eq(comedianProfileEdits.comedianId, comedianId))
    .orderBy(desc(comedianProfileEdits.createdAt))
    .limit(limit);
}

// ============ COMEDIAN SELF-UPDATE (for claimed profiles) ============

export async function updateComedianAsOwner(
  comedianId: number,
  userId: number,
  updates: Partial<InsertComedian>
) {
  const db = await getDb();
  if (!db) return { success: false, error: 'Database not available' };

  // Verify ownership
  const comedian = await getComedianById(comedianId);
  if (!comedian) return { success: false, error: 'Comedian not found' };
  if (comedian.ownerId !== userId) return { success: false, error: 'Not authorized to edit this profile' };

  // Log each field change
  for (const [field, newValue] of Object.entries(updates)) {
    const oldValue = comedian[field as keyof typeof comedian];
    if (oldValue !== newValue) {
      await logProfileEdit({
        comedianId,
        userId,
        fieldName: field,
        oldValue: oldValue ? String(oldValue) : null,
        newValue: newValue ? String(newValue) : null,
      });
    }
  }

  // Calculate profile completeness
  const completeness = calculateProfileCompleteness({ ...comedian, ...updates });
  updates.profileCompleteness = completeness;

  // Update the profile
  await db.update(comedians).set(updates).where(eq(comedians.id, comedianId));

  return { success: true };
}

function calculateProfileCompleteness(comedian: Partial<Comedian>): number {
  const fields = [
    'name', 'bio', 'imageUrl', 'websiteUrl', 'twitterUrl', 'instagramUrl',
    'youtubeUrl', 'podcastUrl', 'podcastName', 'books', 'specials', 'tvSpecials',
    'hometown', 'birthYear', 'debutYear', 'genres', 'featuredVideos',
    'imdbUrl', 'merchUrl', 'newsletterUrl'
  ];
  
  let filled = 0;
  for (const field of fields) {
    const value = comedian[field as keyof typeof comedian];
    if (value && value !== '' && value !== '[]' && value !== 'null') {
      filled++;
    }
  }
  
  return Math.round((filled / fields.length) * 100);
}

export async function searchUnclaimedComedians(search: string, limit: number = 10) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(comedians)
    .where(and(
      like(comedians.name, `%${search}%`),
      eq(comedians.isClaimedProfile, false)
    ))
    .orderBy(desc(comedians.followerCount))
    .limit(limit);
}
