import type { CustomAnswerJson, CustomQuestionJson } from "~/modules/events/model/event.types";
import { summarizeJoinAnswers } from "~/modules/join-questions/model/join-answers";

type MemberAnswersCellProps = {
  questions: CustomQuestionJson;
  answers: CustomAnswerJson | null;
  memberName: string;
  /** Owners and admins are never asked. */
  isAsked: boolean;
  onOpen: () => void;
};

export function MemberAnswersCell({
  questions,
  answers,
  memberName,
  isAsked,
  onOpen,
}: MemberAnswersCellProps) {
  if (!answers) {
    return (
      <span className="text-muted-foreground">{isAsked ? "Not answered" : "Not asked"}</span>
    );
  }

  const summary = summarizeJoinAnswers(questions, answers);
  // Every question was optional and the member sent the form empty.
  if (!summary) return <span className="text-muted-foreground">Left blank</span>;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Answers from ${memberName}: ${summary}`}
      className="block max-w-64 cursor-pointer truncate rounded-sm text-left underline-offset-4 hover:underline"
    >
      {summary}
    </button>
  );
}
