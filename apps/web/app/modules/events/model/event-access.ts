/** How a user's community relates to an event they administer. */
export type EventRole = "host" | "co-host";

export interface EventCapabilities {
  /** Attendee list with emails, phones and answers, including the export. */
  viewAttendees: boolean;
  checkIn: boolean;
  viewStatistics: boolean;
  /** Approve or reject registrations. */
  decideRegistrations: boolean;
  inviteAttendees: boolean;
  /** Edit event details. Price, payment instructions and status are `manageEvent`. */
  editEvent: boolean;
  manageHackathon: boolean;
  /** See who has paid, read-only. */
  viewPaymentStatus: boolean;
  /** Mark paid, refund, receipts, price and payment instructions. */
  managePayments: boolean;
  removeAttendees: boolean;
  /** Invite or remove co-host communities. */
  manageCollaborators: boolean;
  /** Publish, unpublish, cancel or delete the event. */
  manageEvent: boolean;
}

export type EventCapability = keyof EventCapabilities;

/**
 * The single definition of what hosts and co-hosts may do. A co-host co-runs
 * the event; money, removing attendees, the co-host list and the event's
 * lifecycle stay with the host.
 */
export function eventCapabilities(role: EventRole): EventCapabilities {
  const isHost = role === "host";
  return {
    viewAttendees: true,
    checkIn: true,
    viewStatistics: true,
    decideRegistrations: true,
    inviteAttendees: true,
    editEvent: true,
    manageHackathon: true,
    viewPaymentStatus: true,
    managePayments: isHost,
    removeAttendees: isHost,
    manageCollaborators: isHost,
    manageEvent: isHost,
  };
}
