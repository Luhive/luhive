import { z } from "zod";
import { JOIN_TEXTS, type JoinFieldMessages } from "~/modules/community/model/join-texts";

// Schemas for joining communities (guest vs member flows)

export function buildGuestJoinSchema(messages: JoinFieldMessages) {
  return z.object({
    name: z.string().min(2, messages.nameTooShort),
    surname: z.string().min(2, messages.surnameTooShort),
    email: z.string().email(messages.invalidEmail),
    password: z
      .string()
      .min(8, messages.passwordTooShort)
      .regex(/[A-Z]/, messages.passwordNeedsUppercase)
      .regex(/[a-z]/, messages.passwordNeedsLowercase)
      .regex(/[0-9]/, messages.passwordNeedsNumber),
    communityId: z.string().min(1, messages.communityIdRequired),
  });
}

export function buildMemberJoinSchema(messages: JoinFieldMessages) {
  return z.object({
    communityId: z.string().min(1, messages.communityIdRequired),
  });
}

export const guestJoinSchema = buildGuestJoinSchema(JOIN_TEXTS.en.fieldErrors);

export const memberJoinSchema = buildMemberJoinSchema(JOIN_TEXTS.en.fieldErrors);

export type GuestJoinFormValues = z.infer<typeof guestJoinSchema>;
export type MemberJoinFormValues = z.infer<typeof memberJoinSchema>;
