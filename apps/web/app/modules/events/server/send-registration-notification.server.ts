import { createServiceRoleClient } from "~/shared/lib/supabase/server";
import { sendEventRegistrationNotificationEmail } from "~/shared/lib/email.server";

export type SendRegistrationOrganizerNotificationsInput = {
	eventId: string;
	hostCommunityId: string;
	hostCommunityName: string;
	eventTitle: string;
	registrantName: string;
	registrantEmail: string;
	eventDate: string;
	eventTime: string;
	eventLink: string;
	ticketPrice?: string;
	registrationCount?: number;
	totalGain?: string;
	paymentStatus?: "receipt_sent" | "pays_at_door" | "marked_paid";
};

export async function sendRegistrationOrganizerNotifications(
	input: SendRegistrationOrganizerNotificationsInput,
) {
	const {
		eventId,
		hostCommunityId,
		hostCommunityName,
		eventTitle,
		registrantName,
		registrantEmail,
		eventDate,
		eventTime,
		eventLink,
		ticketPrice,
		registrationCount,
		totalGain,
		paymentStatus,
	} = input;

	const serviceClient = createServiceRoleClient();

	// Co-hosts are resolved by community id from the event's accepted
	// collaborations. Names are only for display: they are not unique.
	const { data: collaborations } = await serviceClient
		.from("event_collaborations")
		.select("community_id, community:communities(name)")
		.eq("event_id", eventId)
		.eq("status", "accepted")
		.neq("role", "host");

	const coHosts = (collaborations ?? []).filter(
		(collaboration) => collaboration.community_id !== hostCommunityId,
	);
	const coHostCommunityNames = coHosts
		.map((collaboration) => {
			const community = collaboration.community;
			return Array.isArray(community) ? community[0]?.name : community?.name;
		})
		.filter((name): name is string => Boolean(name));

	const communityIds = [
		...new Set([hostCommunityId, ...coHosts.map((c) => c.community_id)]),
	];

	const [{ data: admins }, { data: communities }] = await Promise.all([
		serviceClient
			.from("community_members")
			.select("user_id")
			.in("community_id", communityIds)
			.in("role", ["owner", "admin"])
			.eq("notify_registrations", true),
		serviceClient
			.from("communities")
			.select("id, created_by")
			.in("id", communityIds),
	]);

	// A community's creator is its owner even without a membership row, so
	// they are notified unless their own row turns notifications off.
	const creators = (communities ?? []).filter(
		(community): community is { id: string; created_by: string } =>
			Boolean(community.created_by),
	);
	let creatorIds: string[] = [];
	if (creators.length > 0) {
		const { data: creatorRows } = await serviceClient
			.from("community_members")
			.select("community_id, user_id, notify_registrations")
			.in("community_id", creators.map((c) => c.id))
			.in("user_id", creators.map((c) => c.created_by));

		creatorIds = creators
			.filter(({ id, created_by }) => {
				const row = creatorRows?.find(
					(r) => r.community_id === id && r.user_id === created_by,
				);
				return row ? row.notify_registrations : true;
			})
			.map((c) => c.created_by);
	}

	const allAdminIds = [
		...new Set([
			...(admins ?? [])
				.map((a) => a.user_id)
				.filter((id): id is string => !!id),
			...creatorIds,
		]),
	];

	const registrationPayloads = [];

	for (const adminId of allAdminIds) {
		try {
			const { data: ownerData } =
				await serviceClient.auth.admin.getUserById(adminId);
			if (ownerData?.user?.email) {
				const { data: profile } = await serviceClient
					.from("profiles")
					.select("full_name")
					.eq("id", adminId)
					.maybeSingle();

				registrationPayloads.push({
					eventTitle,
					registrantName,
					registrantEmail,
					hostCommunityName,
					coHostCommunityNames,
					eventDate,
					eventTime,
					eventLink,
					ticketPrice,
					registrationCount,
					totalGain,
					paymentStatus,
					recipientEmail: ownerData.user.email,
					recipientName:
						profile?.full_name || ownerData.user.email.split("@")[0],
				});
			}
		} catch (error) {
			console.error(
				"Failed to prepare registration notification for admin:",
				adminId,
				error,
			);
		}
	}

	if (registrationPayloads.length > 0) {
		await sendEventRegistrationNotificationEmail(registrationPayloads);
	}
}
