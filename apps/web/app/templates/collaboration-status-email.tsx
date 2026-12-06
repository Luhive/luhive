import * as React from "react";
import {
	CtaButton,
	Divider,
	EmailLayout,
	EmailTitle,
	Eyebrow,
	Paragraph,
	emailColors,
} from "./components/email-layout";

interface CollaborationStatusEmailProps {
	/** "declined": to the host, the invited community said no.
	 *  "removed": to the co-host, the host took them off the event. */
	kind: "declined" | "removed";
	eventTitle: string;
	hostCommunityName: string;
	coHostCommunityName: string;
	/** Where the button goes; omitted when there is nothing useful to open. */
	link?: string;
}

export const CollaborationStatusEmail = ({
	kind = "declined",
	eventTitle = "Tech Meetup 2024",
	hostCommunityName = "Tech Community",
	coHostCommunityName = "Partner Community",
	link,
}: CollaborationStatusEmailProps) => {
	const strong = (text: string) => (
		<strong style={{ color: emailColors.heading }}>{text}</strong>
	);

	return (
		<EmailLayout
			preview={
				kind === "declined"
					? `${coHostCommunityName} declined to co-host ${eventTitle}`
					: `${coHostCommunityName} is no longer co-hosting ${eventTitle}`
			}
		>
			<Eyebrow>
				{kind === "declined" ? "Collaboration declined" : "Collaboration ended"}
			</Eyebrow>
			<EmailTitle>{eventTitle}</EmailTitle>
			<Divider />
			{kind === "declined" ? (
				<Paragraph>
					{strong(coHostCommunityName)} declined your invitation to co-host{" "}
					{strong(eventTitle)}. Nothing changes for the event. You can invite
					another community from the event's edit page.
				</Paragraph>
			) : (
				<Paragraph>
					{strong(hostCommunityName)} removed {strong(coHostCommunityName)} as a
					co-host of {strong(eventTitle)}. The event no longer appears on your
					community page or in your dashboard.
				</Paragraph>
			)}
			{link ? (
				<CtaButton href={link}>
					{kind === "declined" ? "Open event →" : "Open dashboard →"}
				</CtaButton>
			) : null}
		</EmailLayout>
	);
};

export default CollaborationStatusEmail;
