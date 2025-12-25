import { getDb } from "../db";
import { users, userFollows, events, comedians, notifications } from "../../drizzle/schema";
import { eq, and, gt, sql, inArray } from "drizzle-orm";
import { createTicketmasterService } from "./ticketmaster";
import { createSocialMediaService } from "./socialMedia";
import { notifyOwner } from "../_core/notification";

/**
 * Scheduler Service
 * 
 * Manages automated jobs for:
 * 1. Daily event sync from Ticketmaster
 * 2. Weekly social score updates
 * 3. User notifications for followed comedian shows
 */

interface JobResult {
  jobName: string;
  success: boolean;
  startTime: Date;
  endTime: Date;
  details: Record<string, any>;
  error?: string;
}

// Store last run times in memory (in production, use database)
const lastRunTimes: Record<string, number> = {};

export class SchedulerService {
  private ticketmasterApiKey: string | null;

  constructor(ticketmasterApiKey?: string) {
    this.ticketmasterApiKey = ticketmasterApiKey || null;
  }

  /**
   * Run all scheduled jobs that are due
   */
  async runDueJobs(): Promise<JobResult[]> {
    const results: JobResult[] = [];
    const now = Date.now();

    // Daily event sync (every 24 hours)
    const lastEventSync = lastRunTimes["eventSync"] || 0;
    if (now - lastEventSync > 24 * 60 * 60 * 1000) {
      results.push(await this.runEventSyncJob());
      lastRunTimes["eventSync"] = now;
    }

    // Weekly social score update (every 7 days)
    const lastSocialUpdate = lastRunTimes["socialUpdate"] || 0;
    if (now - lastSocialUpdate > 7 * 24 * 60 * 60 * 1000) {
      results.push(await this.runSocialScoreUpdateJob());
      lastRunTimes["socialUpdate"] = now;
    }

    // Notification check (every 6 hours)
    const lastNotificationCheck = lastRunTimes["notificationCheck"] || 0;
    if (now - lastNotificationCheck > 6 * 60 * 60 * 1000) {
      results.push(await this.runNotificationJob());
      lastRunTimes["notificationCheck"] = now;
    }

    return results;
  }

  /**
   * Daily job: Sync events from Ticketmaster
   */
  async runEventSyncJob(): Promise<JobResult> {
    const startTime = new Date();
    const result: JobResult = {
      jobName: "Event Sync",
      success: false,
      startTime,
      endTime: new Date(),
      details: {},
    };

    try {
      if (!this.ticketmasterApiKey) {
        result.error = "Ticketmaster API key not configured";
        result.endTime = new Date();
        return result;
      }

      const tmService = createTicketmasterService(this.ticketmasterApiKey);
      const syncResult = await tmService.syncEventsToDatabase();

      result.success = true;
      result.details = {
        eventsAdded: syncResult.eventsAdded,
        comediansAdded: syncResult.comediansAdded,
        venuesAdded: syncResult.venuesAdded,
        errors: syncResult.errors.length,
      };

      // Notify owner if significant new content
      if (syncResult.eventsAdded > 0) {
        await notifyOwner({
          title: "ComedyTracker: New Events Synced",
          content: `Added ${syncResult.eventsAdded} events, ${syncResult.comediansAdded} comedians, ${syncResult.venuesAdded} venues from Ticketmaster.`,
        });
      }
    } catch (error) {
      result.error = String(error);
    }

    result.endTime = new Date();
    return result;
  }

  /**
   * Weekly job: Update social media scores
   */
  async runSocialScoreUpdateJob(): Promise<JobResult> {
    const startTime = new Date();
    const result: JobResult = {
      jobName: "Social Score Update",
      success: false,
      startTime,
      endTime: new Date(),
      details: {},
    };

    try {
      const socialService = createSocialMediaService();
      const updateResult = await socialService.updateAllSocialScores();

      result.success = true;
      result.details = {
        comediansUpdated: updateResult.updated,
        topChanges: updateResult.updates.slice(0, 5).map(u => ({
          name: u.name,
          trendingChange: u.newTrending - u.oldTrending,
        })),
        errors: updateResult.errors.length,
      };
    } catch (error) {
      result.error = String(error);
    }

    result.endTime = new Date();
    return result;
  }

  /**
   * Regular job: Send notifications for upcoming shows
   */
  async runNotificationJob(): Promise<JobResult> {
    const startTime = new Date();
    const result: JobResult = {
      jobName: "User Notifications",
      success: false,
      startTime,
      endTime: new Date(),
      details: {},
    };

    try {
      const db = await getDb();
      if (!db) {
        result.error = "Database not available";
        result.endTime = new Date();
        return result;
      }

      // Find events in the next 7 days
      const now = Date.now();
      const sevenDaysFromNow = now + 7 * 24 * 60 * 60 * 1000;

      // Get upcoming events
      const upcomingEvents = await db
        .select({
          event: events,
          comedian: comedians,
        })
        .from(events)
        .innerJoin(comedians, eq(events.comedianId, comedians.id))
        .where(
          and(
            gt(events.eventDate, now),
            sql`${events.eventDate} < ${sevenDaysFromNow}`
          )
        );

      let notificationsSent = 0;

      // For each upcoming event, find users who follow that comedian
      for (const { event, comedian } of upcomingEvents) {
        // Get users following this comedian
        const followers = await db
          .select({ userId: userFollows.userId })
          .from(userFollows)
          .where(eq(userFollows.comedianId, comedian.id));

        for (const { userId } of followers) {
          // Check if notification already sent for this event
          const existingNotification = await db
            .select()
            .from(notifications)
            .where(
              and(
                eq(notifications.userId, userId),
                eq(notifications.eventId, event.id),
                eq(notifications.type, "reminder")
              )
            )
            .limit(1);

          if (existingNotification.length === 0) {
            // Create notification
            const daysUntil = Math.ceil((event.eventDate - now) / (24 * 60 * 60 * 1000));
            
            await db.insert(notifications).values({
              userId,
              type: "reminder",
              title: `${comedian.name} is performing soon!`,
              message: `${event.title} is happening in ${daysUntil} days. Don't miss it!`,
              eventId: event.id,
              comedianId: comedian.id,
              isRead: false,
            });

            notificationsSent++;
          }
        }
      }

      result.success = true;
      result.details = {
        upcomingEventsChecked: upcomingEvents.length,
        notificationsSent,
      };
    } catch (error) {
      result.error = String(error);
    }

    result.endTime = new Date();
    return result;
  }

  /**
   * Force run a specific job
   */
  async forceRunJob(jobName: "eventSync" | "socialUpdate" | "notifications"): Promise<JobResult> {
    switch (jobName) {
      case "eventSync":
        return this.runEventSyncJob();
      case "socialUpdate":
        return this.runSocialScoreUpdateJob();
      case "notifications":
        return this.runNotificationJob();
      default:
        return {
          jobName: "Unknown",
          success: false,
          startTime: new Date(),
          endTime: new Date(),
          details: {},
          error: "Unknown job name",
        };
    }
  }

  /**
   * Get job status and last run times
   */
  getJobStatus(): Record<string, { lastRun: Date | null; nextRun: Date }> {
    const now = Date.now();
    
    return {
      eventSync: {
        lastRun: lastRunTimes["eventSync"] ? new Date(lastRunTimes["eventSync"]) : null,
        nextRun: new Date(Math.max(now, (lastRunTimes["eventSync"] || 0) + 24 * 60 * 60 * 1000)),
      },
      socialUpdate: {
        lastRun: lastRunTimes["socialUpdate"] ? new Date(lastRunTimes["socialUpdate"]) : null,
        nextRun: new Date(Math.max(now, (lastRunTimes["socialUpdate"] || 0) + 7 * 24 * 60 * 60 * 1000)),
      },
      notificationCheck: {
        lastRun: lastRunTimes["notificationCheck"] ? new Date(lastRunTimes["notificationCheck"]) : null,
        nextRun: new Date(Math.max(now, (lastRunTimes["notificationCheck"] || 0) + 6 * 60 * 60 * 1000)),
      },
    };
  }
}

export function createSchedulerService(ticketmasterApiKey?: string): SchedulerService {
  return new SchedulerService(ticketmasterApiKey);
}

// Auto-run scheduler every hour when server is running
let schedulerInterval: NodeJS.Timeout | null = null;

export function startScheduler(ticketmasterApiKey?: string): void {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
  }

  const scheduler = createSchedulerService(ticketmasterApiKey);
  
  // Run immediately on start
  scheduler.runDueJobs().then(results => {
    console.log("[Scheduler] Initial run completed:", results.map(r => `${r.jobName}: ${r.success}`).join(", "));
  });

  // Then run every hour
  schedulerInterval = setInterval(async () => {
    try {
      const results = await scheduler.runDueJobs();
      if (results.length > 0) {
        console.log("[Scheduler] Jobs completed:", results.map(r => `${r.jobName}: ${r.success}`).join(", "));
      }
    } catch (error) {
      console.error("[Scheduler] Error running jobs:", error);
    }
  }, 60 * 60 * 1000); // Every hour

  console.log("[Scheduler] Started with hourly checks");
}

export function stopScheduler(): void {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log("[Scheduler] Stopped");
  }
}
