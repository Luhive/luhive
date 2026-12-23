import { z } from "zod";
import type {
  CustomAnswerJson,
  CustomQuestion,
  CustomQuestionJson,
  DropdownOption,
} from "~/modules/events/model/event.types";
import {
  buildCustomAnswersFromFormState,
  formatAnswerForDisplay,
  formatPhoneNumber,
  validateCustomAnswers,
} from "~/modules/events/utils/custom-questions";
import { MAX_DROPDOWN_OPTIONS } from "~/modules/events/utils/custom-questions-constants";

const optionReferenceSchema = z.object({ id: z.string().max(64) });

/** What the browser sends. Option labels are ignored: they are taken from the form. */
export const submittedAnswersSchema = z.record(
  z.string().max(64),
  z.union([
    z.string().max(2_000),
    optionReferenceSchema,
    z.array(optionReferenceSchema).max(MAX_DROPDOWN_OPTIONS),
  ]),
);

export type SubmittedAnswers = z.infer<typeof submittedAnswersSchema>;

function pickOptions(question: CustomQuestion, submitted: SubmittedAnswers[string]) {
  if (typeof submitted === "string") return undefined;
  const ids = new Set([submitted].flat().map((option) => option.id));
  if (!question.allowMultiple && ids.size > 1) return "invalid";

  const chosen = (question.options ?? []).filter((option) => ids.has(option.id));
  if (chosen.length !== ids.size) return "invalid";
  return question.allowMultiple ? chosen : chosen[0];
}

/**
 * Builds the answers to store from the saved questions, so a request cannot add keys or
 * change what an option says. `errors` is keyed by question id, or "phone".
 */
export function rebuildJoinAnswers(
  questions: CustomQuestionJson,
  submitted: SubmittedAnswers,
): { answers: CustomAnswerJson; errors: Record<string, string> } {
  const known: Record<string, string | DropdownOption | DropdownOption[]> = {};
  const errors: Record<string, string> = {};

  for (const question of questions.custom) {
    const value = Object.hasOwn(submitted, question.id) ? submitted[question.id] : undefined;
    if (value === undefined) continue;

    if (question.type === "dropdown") {
      const options = pickOptions(question, value);
      if (options === "invalid") errors[question.id] = "Choose from the listed options";
      else if (options) known[question.id] = options;
    } else if (typeof value === "string") {
      known[question.id] = value;
      // An unreadable link would otherwise be dropped without telling the member.
      if (question.type === "social" && value.trim()) {
        const kept = buildCustomAnswersFromFormState({ ...questions, custom: [question] }, "", known);
        if (!kept[question.id]) errors[question.id] = "Paste a profile link";
      }
    }
  }

  const phone = typeof submitted.phone === "string" ? submitted.phone : "";
  const answers = buildCustomAnswersFromFormState(questions, phone, known);
  return { answers, errors: { ...validateCustomAnswers(answers, questions).errors, ...errors } };
}

function listAnswerTexts(questions: CustomQuestionJson, answers: CustomAnswerJson): string[] {
  return [...questions.custom]
    .sort((a, b) => a.order - b.order)
    .filter((question) => answers[question.id])
    .map((question) => formatAnswerForDisplay(answers[question.id]));
}

/** One line for the members table, such as "Intermediate (B1), 18–25, Travel". */
export function summarizeJoinAnswers(
  questions: CustomQuestionJson,
  answers: CustomAnswerJson,
): string {
  const texts = listAnswerTexts(questions, answers);
  if (texts.length > 0) return texts.join(", ");
  return questions.phone.enabled && answers.phone ? formatPhoneNumber(answers.phone) : "";
}

/** Everything an owner can find a member by. The phone is included with and without spaces. */
export function buildAnswersSearchText(
  questions: CustomQuestionJson,
  answers: CustomAnswerJson,
): string {
  const phones =
    questions.phone.enabled && answers.phone
      ? [answers.phone, formatPhoneNumber(answers.phone)]
      : [];
  return [...listAnswerTexts(questions, answers), ...phones].join(" ").toLowerCase();
}
