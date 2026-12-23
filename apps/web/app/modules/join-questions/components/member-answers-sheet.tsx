import { RegistrationAnswersDisplay } from "~/modules/events/components/registration/registration-answers-display";
import type { CustomAnswerJson, CustomQuestionJson } from "~/modules/events/model/event.types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "~/shared/components/ui/sheet";

type MemberAnswersSheetProps = {
  questions: CustomQuestionJson;
  /** Stays set while the sheet closes, so its content does not vanish first. */
  member: { full_name: string; joinAnswers?: CustomAnswerJson | null } | null;
  isOpen: boolean;
  onClose: () => void;
};

export function MemberAnswersSheet({
  questions,
  member,
  isOpen,
  onClose,
}: MemberAnswersSheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="break-words pr-6">{member?.full_name}</SheetTitle>
          <SheetDescription>Join questions</SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-6 [overflow-wrap:anywhere]">
          <RegistrationAnswersDisplay answers={member?.joinAnswers ?? null} questions={questions} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
