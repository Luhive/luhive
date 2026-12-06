import type { ActionFunctionArgs } from "react-router";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";
import { requireEventCapability } from "~/modules/events/server/event-access.server";
import {
  getRegistrationByCheckinToken,
  markAttended,
} from "~/modules/events/data/checkin-repo.server";

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== "POST") {
    return Response.json({ error: "method_not_allowed" }, { status: 405 });
  }

  let token = "";
  let eventId = "";
  try {
    const body = (await request.json()) as { token?: string; eventId?: string };
    token = (body.token ?? "").trim();
    eventId = (body.eventId ?? "").trim();
  } catch {
    return Response.json({ error: "invalid_payload" }, { status: 400 });
  }

  if (!token || !eventId) {
    return Response.json({ error: "missing_required_fields" }, { status: 400 });
  }

  const access = await requireEventCapability(request, eventId, "checkIn");
  if (!access.ok) {
    return Response.json(
      { error: access.status === 401 ? "unauthorized" : "forbidden" },
      { status: access.status === 401 ? 401 : 403 },
    );
  }

  const serviceClient = createServiceRoleClient();
  const { registration, error: registrationError } =
    await getRegistrationByCheckinToken(serviceClient, token, eventId);

  if (registrationError || !registration) {
    return Response.json({ error: "invalid_token" }, { status: 404 });
  }

  if (registration.approval_status !== "approved") {
    return Response.json({ error: "not_approved" }, { status: 403 });
  }

  if (registration.is_attended) {
    return Response.json({ error: "already_attended" }, { status: 409 });
  }

  const { attendedAt, error: updateError } = await markAttended(
    serviceClient,
    registration.id
  );

  if (updateError) {
    return Response.json({ error: "failed_to_mark_attended" }, { status: 500 });
  }

  const name =
    registration.anonymous_name ||
    (registration.profiles as { full_name?: string } | null)?.full_name ||
    "Attendee";

  return Response.json({
    success: true,
    name,
    attendedAt,
  });
}
