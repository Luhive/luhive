import { lazy, Suspense } from "react";
import { usePendingJoinQuestions } from "~/modules/join-questions/hooks/use-pending-join-questions";

// Most visits have nothing to ask, so the form is only downloaded when there is.
const JoinQuestionsDialog = lazy(() =>
  import("~/modules/join-questions/components/join-questions-dialog").then((module) => ({
    default: module.JoinQuestionsDialog,
  })),
);

type JoinQuestionsPromptProps = { communityId: string; communityName: string };

/** Asks a member the community's join questions. Render it only for members who are not managers. */
export function JoinQuestionsPrompt({ communityId, communityName }: JoinQuestionsPromptProps) {
  const { pending, close, postpone } = usePendingJoinQuestions(communityId);
  if (!pending) return null;

  return (
    <Suspense fallback={null}>
      <JoinQuestionsDialog
        communityId={communityId}
        communityName={communityName}
        pending={pending}
        onPostpone={postpone}
        onAnswered={close}
      />
    </Suspense>
  );
}
