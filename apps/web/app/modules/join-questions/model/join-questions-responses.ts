import type { CustomAnswerJson, CustomQuestionJson } from "~/modules/events/model/event.types";
import type { JoinForm, JoinFormError } from "~/modules/join-questions/model/join-form";

/** The questions a member has not answered yet. */
export type PendingJoinQuestions = {
  questions: CustomQuestionJson;
  /** The member's own number, to fill in the phone question. */
  savedPhone: string | null;
};

export type SaveJoinAnswersResponse =
  | { success: true }
  | {
      success: false;
      error: string;
      errors?: Record<string, string>;
      /** The current questions, which may have changed since the member opened them. */
      questions?: CustomQuestionJson;
    };

export type JoinFormResponse = { isAvailable: false } | { isAvailable: true; form: JoinForm };

export type SaveJoinFormResponse =
  | { success: true; form: JoinForm }
  | { success: false; error: string; errors?: JoinFormError[] };

/** Null questions: the community has no form. */
export type MemberJoinAnswers = {
  questions: CustomQuestionJson | null;
  answersByMembershipId: Record<string, CustomAnswerJson>;
};
