import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, bigint } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  // Location preferences
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  country: varchar("country", { length: 100 }),
  searchRadius: int("searchRadius").default(50), // Default 50 miles
  // Notification preferences
  emailNotifications: boolean("emailNotifications").default(true),
  pushNotifications: boolean("pushNotifications").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Comedians table - stores comedian profiles
 */
export const comedians = mysqlTable("comedians", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  bio: text("bio"),
  imageUrl: text("imageUrl"),
  // Social media links
  websiteUrl: text("websiteUrl"),
  twitterUrl: text("twitterUrl"),
  instagramUrl: text("instagramUrl"),
  youtubeUrl: text("youtubeUrl"),
  tiktokUrl: text("tiktokUrl"),
  facebookUrl: text("facebookUrl"),
  // Podcast information (enhanced)
  podcastUrl: text("podcastUrl"), // Link to podcast (Spotify, Apple, etc.)
  podcastName: varchar("podcastName", { length: 255 }), // Name of their podcast
  podcastAppleUrl: text("podcastAppleUrl"), // Apple Podcasts link
  podcastSpotifyUrl: text("podcastSpotifyUrl"), // Spotify Podcasts link
  podcastRssUrl: text("podcastRssUrl"), // RSS feed URL
  podcastDescription: text("podcastDescription"), // Podcast description
  // Books & Publications
  books: text("books"), // JSON: [{"title": "...", "coverUrl": "...", "amazonUrl": "...", "year": 2023, "type": "book|audiobook|ebook"}]
  // Additional links
  newsletterUrl: text("newsletterUrl"), // Newsletter/mailing list signup
  merchUrl: text("merchUrl"), // Merchandise store
  bookingUrl: text("bookingUrl"), // Booking/agent contact
  imdbUrl: text("imdbUrl"), // IMDB profile
  wikipediaUrl: text("wikipediaUrl"), // Wikipedia page
  spotifyUrl: text("spotifyUrl"), // Spotify artist page (for specials)
  netflixUrl: text("netflixUrl"), // Netflix specials page
  // Entrepreneurial ventures
  patreonUrl: text("patreonUrl"), // Patreon/membership page
  coursesUrl: text("coursesUrl"), // Online courses/masterclass
  actingCredits: text("actingCredits"), // JSON: [{"title": "...", "year": 2023, "role": "...", "type": "movie|tv"}]
  writingCredits: text("writingCredits"), // JSON: [{"title": "...", "year": 2023, "type": "movie|tv|book"}]
  // Featured videos (JSON array of YouTube video IDs)
  featuredVideos: text("featuredVideos"), // JSON: [{"id": "abc123", "title": "Best Set"}]
  // Additional profile info
  hometown: varchar("hometown", { length: 255 }),
  birthYear: int("birthYear"),
  debutYear: int("debutYear"), // Year they started comedy
  genres: text("genres"), // JSON array: ["observational", "dark", "political"]
  awards: text("awards"), // JSON array of awards
  specials: text("specials"), // JSON array: [{"title": "...", "year": 2023, "platform": "Netflix"}]
  tvSpecials: text("tvSpecials"), // JSON array: [{"title": "...", "year": 2023, "network": "HBO", "streamingUrl": "..."}]
  // Comedian account linking (for self-service portal)
  ownerId: int("ownerId"), // Links to users table - the comedian who owns this profile
  isClaimedProfile: boolean("isClaimedProfile").default(false), // Whether profile is claimed by comedian
  claimVerifiedAt: timestamp("claimVerifiedAt"), // When the claim was verified
  profileCompleteness: int("profileCompleteness").default(0), // 0-100 percentage
  // Virality metrics (for hotlist feature)
  socialScore: int("socialScore").default(0), // Aggregate engagement score
  followerCount: int("followerCount").default(0), // Platform followers
  trendingScore: int("trendingScore").default(0), // Recent engagement boost
  isVerified: boolean("isVerified").default(false),
  isFeatured: boolean("isFeatured").default(false),
  isUpcoming: boolean("isUpcoming").default(false), // Up-and-coming talent flag
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Comedian = typeof comedians.$inferSelect;
export type InsertComedian = typeof comedians.$inferInsert;

/**
 * Venues table - stores venue information with geolocation
 */
export const venues = mysqlTable("venues", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  address: text("address"),
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 100 }),
  country: varchar("country", { length: 100 }).default("USA"),
  postalCode: varchar("postalCode", { length: 20 }),
  latitude: decimal("latitude", { precision: 10, scale: 7 }).notNull(),
  longitude: decimal("longitude", { precision: 10, scale: 7 }).notNull(),
  capacity: int("capacity"),
  imageUrl: text("imageUrl"),
  websiteUrl: text("websiteUrl"),
  phone: varchar("phone", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Venue = typeof venues.$inferSelect;
export type InsertVenue = typeof venues.$inferInsert;

/**
 * Events table - stores comedy show events
 */
export const events = mysqlTable("events", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  comedianId: int("comedianId").notNull(),
  venueId: int("venueId").notNull(),
  // Event timing (stored as UTC timestamps)
  eventDate: bigint("eventDate", { mode: "number" }).notNull(), // Unix timestamp ms
  doorsOpen: bigint("doorsOpen", { mode: "number" }), // Unix timestamp ms
  endTime: bigint("endTime", { mode: "number" }), // Unix timestamp ms
  // Ticket information
  ticketUrl: text("ticketUrl"), // External ticket link
  ticketProvider: varchar("ticketProvider", { length: 50 }), // ticketmaster, eventbrite, etc.
  minPrice: decimal("minPrice", { precision: 10, scale: 2 }),
  maxPrice: decimal("maxPrice", { precision: 10, scale: 2 }),
  ticketsAvailable: boolean("ticketsAvailable").default(true),
  isSoldOut: boolean("isSoldOut").default(false),
  // Event metadata
  imageUrl: text("imageUrl"),
  ageRestriction: varchar("ageRestriction", { length: 10 }).default("18+"),
  status: mysqlEnum("status", ["scheduled", "cancelled", "postponed", "completed"]).default("scheduled"),
  isFeatured: boolean("isFeatured").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Event = typeof events.$inferSelect;
export type InsertEvent = typeof events.$inferInsert;

/**
 * User follows - tracks which comedians users follow
 */
export const userFollows = mysqlTable("userFollows", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  comedianId: int("comedianId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserFollow = typeof userFollows.$inferSelect;
export type InsertUserFollow = typeof userFollows.$inferInsert;

/**
 * Ticket purchases - tracks user ticket purchase history
 */
export const ticketPurchases = mysqlTable("ticketPurchases", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  eventId: int("eventId").notNull(),
  purchaseDate: bigint("purchaseDate", { mode: "number" }).notNull(), // Unix timestamp ms
  quantity: int("quantity").default(1),
  totalPrice: decimal("totalPrice", { precision: 10, scale: 2 }),
  ticketProvider: varchar("ticketProvider", { length: 50 }),
  confirmationCode: varchar("confirmationCode", { length: 100 }),
  status: mysqlEnum("status", ["pending", "confirmed", "cancelled", "refunded"]).default("confirmed"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TicketPurchase = typeof ticketPurchases.$inferSelect;
export type InsertTicketPurchase = typeof ticketPurchases.$inferInsert;

/**
 * Notifications - stores user notifications
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["new_event", "reminder", "price_drop", "sold_out", "system"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  eventId: int("eventId"),
  comedianId: int("comedianId"),
  isRead: boolean("isRead").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Event reminders - stores user-set reminders for events
 */
export const eventReminders = mysqlTable("eventReminders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  eventId: int("eventId").notNull(),
  reminderDate: bigint("reminderDate", { mode: "number" }).notNull(), // Unix timestamp ms
  isSent: boolean("isSent").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EventReminder = typeof eventReminders.$inferSelect;
export type InsertEventReminder = typeof eventReminders.$inferInsert;


/**
 * Profile claim requests - for comedians to claim their profiles
 */
export const profileClaimRequests = mysqlTable("profileClaimRequests", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // User requesting the claim
  comedianId: int("comedianId").notNull(), // Profile being claimed
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  // Verification information
  verificationMethod: varchar("verificationMethod", { length: 50 }), // social_media, email, document
  verificationProof: text("verificationProof"), // Link to social post, email domain, etc.
  verificationNotes: text("verificationNotes"), // Admin notes
  // Contact info provided by claimant
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactPhone: varchar("contactPhone", { length: 20 }),
  managementCompany: varchar("managementCompany", { length: 255 }),
  // Timestamps
  reviewedBy: int("reviewedBy"), // Admin who reviewed
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProfileClaimRequest = typeof profileClaimRequests.$inferSelect;
export type InsertProfileClaimRequest = typeof profileClaimRequests.$inferInsert;

/**
 * Comedian profile edits - audit log for profile changes by comedians
 */
export const comedianProfileEdits = mysqlTable("comedianProfileEdits", {
  id: int("id").autoincrement().primaryKey(),
  comedianId: int("comedianId").notNull(),
  userId: int("userId").notNull(), // Who made the edit
  fieldName: varchar("fieldName", { length: 100 }).notNull(),
  oldValue: text("oldValue"),
  newValue: text("newValue"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ComedianProfileEdit = typeof comedianProfileEdits.$inferSelect;
export type InsertComedianProfileEdit = typeof comedianProfileEdits.$inferInsert;
