import { z } from "zod";
import type { CustomQuestionJson } from "~/modules/events/model/event.types";
import {
  MAX_CUSTOM_QUESTIONS,
  MAX_DROPDOWN_OPTIONS,
  MAX_OPTION_LENGTH,
  MAX_QUESTION_LABEL_LENGTH,
  MIN_QUESTION_LABEL_LENGTH,
} from "~/modules/events/utils/custom-questions-constants";

export type JoinForm = { isEnabled: boolean; questions: CustomQuestionJson };

export type JoinFormError = {
  /** Null when the error is about the form as a whole. */
  questionId: string | null;
  message: string;
};

export const EMPTY_QUESTIONS: CustomQuestionJson = {
  phone: { enabled: false, required: false },
  custom: [],
};

const questionBase = {
  id: z.uuid(),
  label: z
    .string()
    .trim()
    .min(MIN_QUESTION_LABEL_LENGTH, `Use at least ${MIN_QUESTION_LABEL_LENGTH} characters`)
    .max(MAX_QUESTION_LABEL_LENGTH, `Use at most ${MAX_QUESTION_LABEL_LENGTH} characters`),
  required: z.boolean(),
  order: z.number(),
};

const optionSchema = z.object({
  id: z.uuid(),
  label: z.string().trim().max(MAX_OPTION_LENGTH, `Keep options to ${MAX_OPTION_LENGTH} characters`),
});

const questionSchema = z.discriminatedUnion("type", [
  z.object({ ...questionBase, type: z.literal("text") }),
  z.object({
    ...questionBase,
    type: z.literal("social"),
    network: z.enum(["x", "linkedin", "instagram", "omicron"]).default("linkedin"),
  }),
  z.object({
    ...questionBase,
    type: z.literal("dropdown"),
    allowMultiple: z.boolean().default(false),
    options: z
      .array(optionSchema)
      .max(MAX_DROPDOWN_OPTIONS, `Use at most ${MAX_DROPDOWN_OPTIONS} options`)
      // The builder leaves an empty row behind when an option was added but never typed.
      .transform((options) => options.filter((option) => option.label))
      .refine((options) => options.length > 0, "Add at least one option"),
  }),
]);

const questionsSchema = z.object({
  phone: z
    .object({ enabled: z.boolean(), required: z.boolean() })
    .transform(({ enabled, required }) => ({ enabled, required: enabled && required })),
  custom: z
    .array(questionSchema)
    .max(MAX_CUSTOM_QUESTIONS, `Use at most ${MAX_CUSTOM_QUESTIONS} questions`)
    .transform((questions) => questions.map((question, order) => ({ ...question, order })))
    .refine((questions) => {
      const ids = questions.flatMap((question) => [
        question.id,
        ...(question.type === "dropdown" ? question.options.map((option) => option.id) : []),
      ]);
      return new Set(ids).size === ids.length;
    }, "Two questions or options have the same id"),
});

const joinFormSchema = z
  .object({ isEnabled: z.boolean(), questions: questionsSchema })
  .refine(({ isEnabled, questions }) => !isEnabled || hasQuestions(questions), {
    message: "Add a question before turning this on",
  });

export function hasQuestions({ phone, custom }: CustomQuestionJson): boolean {
  return phone.enabled || custom.length > 0;
}

function readQuestionId(input: unknown, path: PropertyKey[]): string | null {
  const [root, list, index] = path;
  if (root !== "questions" || list !== "custom" || typeof index !== "number") return null;
  return (input as JoinForm).questions.custom[index]?.id ?? null;
}

/** Cleans up and checks a form. Lists one error per question, for the owner to fix. */
export function parseJoinForm(
  input: unknown,
): { form: JoinForm; errors: null } | { form: null; errors: JoinFormError[] } {
  const parsed = joinFormSchema.safeParse(input);
  if (parsed.success) return { form: parsed.data, errors: null };

  const errors = new Map<string | null, JoinFormError>();
  for (const { path, message } of parsed.error.issues) {
    const questionId = readQuestionId(input, path);
    if (!errors.has(questionId)) errors.set(questionId, { questionId, message });
  }
  return { form: null, errors: [...errors.values()] };
}
