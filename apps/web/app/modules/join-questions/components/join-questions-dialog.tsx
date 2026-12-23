import { toast } from "sonner";
import { CustomQuestionFields } from "~/modules/events/components/registration/custom-question-fields";
import { useJoinAnswersForm } from "~/modules/join-questions/hooks/use-join-answers-form";
import type { PendingJoinQuestions } from "~/modules/join-questions/model/join-questions-responses";
import { Button } from "~/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/shared/components/ui/dialog";
import { Spinner } from "~/shared/components/ui/spinner";

type JoinQuestionsDialogProps = {
  communityId: string;
  communityName: string;
  pending: PendingJoinQuestions;
  onPostpone: () => void;
  onAnswered: () => void;
};

export function JoinQuestionsDialog({
  communityId,
  communityName,
  pending,
  onPostpone,
  onAnswered,
}: JoinQuestionsDialogProps) {
  const form = useJoinAnswersForm({
    communityId,
    pending,
    onSaved: () => {
      toast.success("Thanks, your answers are saved");
      onAnswered();
    },
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onPostpone()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
        // A tap beside the dialog must not throw away typed answers.
        onInteractOutside={(event) => event.preventDefault()}
        // Focusing the first field would open the keyboard on phones.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>A few quick questions</DialogTitle>
          <DialogDescription>
            {communityName} asks every member these once.
          </DialogDescription>
        </DialogHeader>

        <form
          noValidate
          className="grid min-w-0 gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            // React passes events up through portals, to any form around this dialog.
            event.stopPropagation();
            form.submit();
          }}
        >
          <CustomQuestionFields
            customQuestions={form.questions}
            phone={form.phone}
            customAnswers={form.answers}
            errors={form.errors}
            onPhoneChange={form.changePhone}
            onPhoneBlur={form.checkPhone}
            onAnswerChange={form.changeAnswer}
            onMultiCheckboxChange={form.toggleOption}
            isSubmitting={form.isSaving}
            phoneInputId="join-questions-phone"
          />

          {form.failure && (
            <p role="alert" className="text-sm text-destructive">
              {form.failure}
            </p>
          )}

          <div className="grid gap-3">
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={onPostpone} disabled={form.isSaving}>
                Later
              </Button>
              <Button type="submit" disabled={form.isSaving}>
                {form.isSaving && <Spinner />}
                Send answers
              </Button>
            </div>
            <p className="text-xs text-muted-foreground sm:text-right">
              Only you and the {communityName} team can see your answers.
            </p>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
