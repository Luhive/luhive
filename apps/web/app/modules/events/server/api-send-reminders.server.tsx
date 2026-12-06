import { createServiceRoleClient } from "~/shared/lib/supabase/server";
import { EventReminderEmail } from "~/templates/event-reminder-email";
import { GoogleMaps } from "~/modules/events/utils/google-maps";
import { Resend } from "resend";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import type { ActionFunctionArgs } from "react-router";
import { Routes } from "~/shared/lib/routing/routes";
import { publicEventSlug } from "~/modules/events/utils/event-slug";
import type { Database } from "~/shared/models/database.types";

dayjs.extend(utc);
dayjs.extend(timezone);

type ReminderTime = Database["public"]["Enums"]["reminder_time"];

const REMINDER_TIMES: ReminderTime[] = [
  "1-hour",
  "3-hours",
  "5-hours",
  "1-day",
  "3-days",
  "5-days",
];

/**
 * External cron must POST to /api/events/send-reminders once per offset, e.g. every 30 minutes:
 * { "reminderTime": "5-days" | "3-days" | "1-day" | "5-hours" | "3-hours" | "1-hour", "secret": CRON_SECRET }
 */
interface SendRemindersRequest {
  reminderTime: ReminderTime;
  secret?: string;
}

const CRON_SECRET = process.env.CRON_SECRET;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const EMAIL_SENDER = process.env.EMAIL_SENDER || "events@events.luhive.com";
const FROM_EMAIL_ADDRESS = process.env.EMAIL_SENDER?.includes("<")
  ? (process.env.EMAIL_SENDER.match(/<([^>]+)>/)?.[1] ?? EMAIL_SENDER)
  : EMAIL_SENDER;

function fromCommunity(communityName: string): string {
  return `${communityName} <${FROM_EMAIL_ADDRESS}>`;
}

function getRemindersToSend(reminderTime: ReminderTime) {
  const now = dayjs.utc();

  switch (reminderTime) {
    case "1-hour":
      return {
        start: now.clone().add(1, "hour").subtract(10, "minutes"),
        end: now.clone().add(1, "hour").add(10, "minutes"),
      };
    case "3-hours":
      return {
        start: now.clone().add(3, "hours").subtract(15, "minutes"),
        end: now.clone().add(3, "hours").add(15, "minutes"),
      };
    case "5-hours":
      return {
        start: now.clone().add(5, "hours").subtract(15, "minutes"),
        end: now.clone().add(5, "hours").add(15, "minutes"),
      };
    case "1-day":
      return {
        start: now.clone().add(1, "day").subtract(30, "minutes"),
        end: now.clone().add(1, "day").add(30, "minutes"),
      };
    case "3-days":
      return {
        start: now.clone().add(3, "day").subtract(30, "minutes"),
        end: now.clone().add(3, "day").add(30, "minutes"),
      };
    case "5-days":
      return {
        start: now.clone().add(5, "day").subtract(30, "minutes"),
        end: now.clone().add(5, "day").add(30, "minutes"),
      };
  }
}

function getReminderSubjectSuffix(reminderTime: ReminderTime): string {
  switch (reminderTime) {
    case "5-days":
      return "in 5 days";
    case "3-days":
      return "in 3 days";
    case "1-day":
      return "tomorrow";
    case "5-hours":
      return "starting in 5 hours";
    case "3-hours":
      return "starting in 3 hours";
    case "1-hour":
      return "starting in 1 hour";
  }
}

interface EventWithReminders {
  id: string;
  slug: string | null;
  title: string;
  start_time: string;
  end_time: string | null;
  timezone: string;
  location_address: string | null;
  location_name: string | null;
  location_place_id: string | null;
  online_meeting_link: string | null;
  community_id: string;
  event_reminders: {
    reminder_times: ReminderTime[];
    custom_message: string | null;
  } | null;
  communities: {
    name: string;
    slug: string;
    logo_url: string | null;
  } | null;
}

interface EventRegistration {
  id: string;
  user_id: string | null;
  anonymous_name: string | null;
  anonymous_email: string | null;
  is_verified: boolean;
}

async function sendRemindersHandler(body: SendRemindersRequest) {
  const { reminderTime, secret } = body;

  // Fails closed: without a configured secret nobody can trigger a run.
  if (!CRON_SECRET || secret !== CRON_SECRET) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!REMINDER_TIMES.includes(reminderTime)) {
    return Response.json(
      { error: "Invalid reminderTime parameter" },
      { status: 400 }
    );
  }

  try {
    const supabase = createServiceRoleClient();
    const timeRange = getRemindersToSend(reminderTime);

    const { data: eventsWithReminders, error: eventsError } =
      await supabase
        .from("events")
        .select(
          `
          id,
          slug,
          title,
          start_time,
          end_time,
          timezone,
          location_address,
          location_name,
          location_place_id,
          online_meeting_link,
          community_id,
          event_reminders(reminder_times, custom_message),
          communities(name, slug, logo_url)
        `
        )
        .eq("status", "published")
        .gte("start_time", timeRange.start.toISOString())
        .lte("start_time", timeRange.end.toISOString()) as {
        data: EventWithReminders[] | null;
        error: any;
      };

    if (eventsError) {
      return Response.json(
        { error: "Failed to query events", details: eventsError },
        { status: 500 }
      );
    }

    if (!eventsWithReminders || eventsWithReminders.length === 0) {
      return Response.json({
        success: true,
        reminders_sent: 0,
        message: "No events to remind",
      });
    }

    let totalReminders = 0;
    const failedReminders: string[] = [];

    for (const event of eventsWithReminders) {
      if (
        !event.event_reminders ||
        !event.event_reminders.reminder_times?.includes(reminderTime)
      ) {
        continue;
      }

      const { data: registrations } = await supabase
        .from("event_registrations")
        .select(
          "id, user_id, anonymous_name, anonymous_email, is_verified"
        )
        .eq("event_id", event.id)
        .eq("approval_status", "approved")
        .eq("rsvp_status", "going") as {
        data: EventRegistration[] | null;
        error: any;
      };

      if (!registrations || registrations.length === 0) continue;

      const eventDate = dayjs(event.start_time)
        .tz(event.timezone)
        .format("dddd, MMMM D, YYYY");

      const eventTime = dayjs(event.start_time)
        .tz(event.timezone)
        .format("h:mm A z");

      for (const registration of registrations) {
        try {
          let participantEmail: string;
          let participantName: string;

          if (registration.user_id) {
            const { data: userData } =
              await supabase.auth.admin.getUserById(
                registration.user_id
              );

            if (!userData?.user?.email) continue;

            participantEmail = userData.user.email;
            participantName =
              userData.user.user_metadata?.full_name ||
              participantEmail.split("@")[0];
          } else {
            if (!registration.anonymous_email) continue;

            participantEmail = registration.anonymous_email;
            participantName =
              registration.anonymous_name || "Guest";
          }

          const { data: sentReminder } = await supabase
            .from("sent_reminders")
            .select("id")
            .eq("registration_id", registration.id)
            .eq("reminder_time", reminderTime)
            .single();

          if (sentReminder) continue;

          if (!RESEND_API_KEY) continue;

          const resend = new Resend(RESEND_API_KEY);

          const communityName =
            event.communities?.name || "Community";

          const { data: emailData, error: emailError } =
            await resend.emails.send({
              from: fromCommunity(communityName),
              to: [participantEmail],
              subject: `Reminder: ${event.title} is ${getReminderSubjectSuffix(reminderTime)}`,
              react: EventReminderEmail({
                eventTitle: event.title,
                communityName,
                communityLogoUrl:
                  event.communities?.logo_url || null,
                eventDate,
                eventTime,
                eventLink: Routes.absolute(
                  "https://luhive.com",
                  Routes.community.event(
                    event.communities?.slug ?? "community",
                    publicEventSlug(event),
                  ),
                ),
                recipientName: participantName,
                locationAddress:
                  event.location_address || undefined,
                locationMapUrl: event.location_address
                  ? GoogleMaps.mapsSearchUrl({
                      name: event.location_name,
                      address: event.location_address,
                      placeId: event.location_place_id,
                    })
                  : undefined,
                reminderTime,
              }),
            });

          if (emailError || !emailData?.id) {
            failedReminders.push(participantEmail);
            continue;
          }

          await supabase.from("sent_reminders").insert({
            event_id: event.id,
            registration_id: registration.id,
            reminder_time: reminderTime,
            recipient_email: participantEmail,
          });

          totalReminders++;
        } catch (error) {
          failedReminders.push(
            registration.id + ": " + String(error)
          );
        }
      }
    }

    return Response.json({
      success: true,
      reminders_sent: totalReminders,
      failures:
        failedReminders.length > 0 ? failedReminders : undefined,
    });
  } catch (error) {
    return Response.json(
      {
        error: "Internal server error",
        details:
          error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  try {
    const body = await request.json();
    return sendRemindersHandler(body);
  } catch (error) {
    return Response.json(
      {
        error: "Invalid request format",
        details:
          error instanceof Error ? error.message : String(error),
      },
      { status: 400 }
    );
  }
}