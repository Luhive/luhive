import type { CustomQuestion } from "~/modules/events/model/event.types";
import type { JoinFormError } from "~/modules/join-questions/model/join-form";

/** The question builder gives each card this id. */
function scrollToQuestion(questionId: string) {
  document
    .getElementById(`question-card-${questionId}`)
    ?.scrollIntoView({ behavior: "smooth", block: "center" });
}

type JoinFormErrorsProps = { errors: JoinFormError[]; questions: CustomQuestion[] };

/** The builder cannot show these inside its cards, so each one links to its question. */
export function JoinFormErrors({ errors, questions }: JoinFormErrorsProps) {
  if (errors.length === 0) return null;

  return (
    <ul role="alert" className="space-y-1 text-sm text-destructive">
      {errors.map(({ questionId, message }) => (
        <li key={questionId ?? "form"}>
          {questionId ? (
            <button
              type="button"
              className="text-left underline underline-offset-4"
              onClick={() => scrollToQuestion(questionId)}
            >
              Question {questions.findIndex(({ id }) => id === questionId) + 1}: {message}
            </button>
          ) : (
            message
          )}
        </li>
      ))}
    </ul>
  );
}
