import type { ActionFunctionArgs } from "react-router";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";
import { requireEventCapability } from "~/modules/events/server/event-access.server";
import { releaseTicketOrderForCancellation } from "~/modules/events/server/release-ticket-order-for-cancellation.server";

export async function action({ request }: ActionFunctionArgs) {
	if (request.method !== "POST") {
		return { success: false, error: "Method not allowed" };
	}

	const formData = await request.formData();
	const registrationId = formData.get("registrationId") as string;
	const eventId = formData.get("eventId") as string;

	if (!registrationId || !eventId) {
		return { success: false, error: "Missing required fields" };
	}

	// Removing an attendee is host-only. The delete runs with the service role
	// so a refused or empty delete is never reported as success.
	const access = await requireEventCapability(request, eventId, "removeAttendees");
	if (!access.ok) {
		return { success: false, error: access.error };
	}
	const supabase = createServiceRoleClient();

	try {
		const released = await releaseTicketOrderForCancellation({
			registrationId,
			eventId,
		});
		if (!released.ok) {
			return { success: false, error: released.error };
		}

		const { data: deleted, error: deleteError } = await supabase
			.from("event_registrations")
			.delete()
			.eq("id", registrationId)
			.eq("event_id", eventId)
			.select("id");

		if (deleteError) {
			console.error("Error deleting registration:", deleteError);
			return { success: false, error: "Failed to delete registration" };
		}
		if (!deleted || deleted.length === 0) {
			return { success: false, error: "Registration not found" };
		}

		return { success: true, message: "Registration deleted successfully" };
	} catch (error) {
		console.error("Error:", error);
		return { success: false, error: "An unexpected error occurred" };
	}
}
