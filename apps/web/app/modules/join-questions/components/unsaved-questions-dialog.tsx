import { useUnsavedChangesGuard } from "~/modules/join-questions/hooks/use-unsaved-changes-guard";
import { Button } from "~/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/shared/components/ui/dialog";

export function UnsavedQuestionsDialog({ hasUnsavedChanges }: { hasUnsavedChanges: boolean }) {
  const { isLeaving, leave, stay } = useUnsavedChangesGuard(hasUnsavedChanges);

  return (
    <Dialog open={isLeaving} onOpenChange={(open) => !open && stay()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Leave without saving?</DialogTitle>
          <DialogDescription>Your changes to the join questions will be lost.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={leave}>
            Leave
          </Button>
          <Button onClick={stay}>Keep editing</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
