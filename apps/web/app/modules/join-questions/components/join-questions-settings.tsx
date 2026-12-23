import { toast } from "sonner";
import { CustomQuestionsBuilder } from "~/modules/events/components/registration/custom-questions-builder";
import { JoinFormErrors } from "~/modules/join-questions/components/join-form-errors";
import { UnsavedQuestionsDialog } from "~/modules/join-questions/components/unsaved-questions-dialog";
import { useJoinFormEditor } from "~/modules/join-questions/hooks/use-join-form-editor";
import { Button } from "~/shared/components/ui/button";
import { Label } from "~/shared/components/ui/label";
import { Skeleton } from "~/shared/components/ui/skeleton";
import { Spinner } from "~/shared/components/ui/spinner";
import { Switch } from "~/shared/components/ui/switch";

/** Where the owner writes the questions new members are asked. */
export function JoinQuestionsSettings({ communityId }: { communityId: string }) {
  const editor = useJoinFormEditor(communityId, {
    onSaved: () => toast.success("Join questions saved"),
  });

  return (
    <section className="max-w-2xl space-y-8">
      <div className="space-y-1.5">
        <h2 className="text-2xl font-semibold tracking-tight">Join questions</h2>
        <p className="text-sm text-muted-foreground">
          Members answer these once. You see the answers in the members table.
        </p>
      </div>

      {editor.status === "loading" && <Skeleton className="h-32 w-full" />}
      {editor.status === "unavailable" && (
        <p className="text-sm text-muted-foreground">Not available yet</p>
      )}
      {editor.status === "failed" && (
        <p className="text-sm text-destructive">The questions did not load. Reload the page.</p>
      )}

      {editor.form && (
        <>
          <div className="flex items-center gap-3">
            <Label htmlFor="join-questions-enabled" className="min-w-0 flex-1 cursor-pointer">
              Ask members these questions
            </Label>
            <Switch
              id="join-questions-enabled"
              checked={editor.form.isEnabled}
              onCheckedChange={editor.setIsEnabled}
            />
          </div>

          {/* Changes typed during a save would be lost when the saved form arrives. */}
          <fieldset disabled={editor.isSaving} className="min-w-0">
            <CustomQuestionsBuilder
              key={editor.savedVersion}
              value={editor.form.questions}
              onChange={editor.setQuestions}
            />
          </fieldset>

          <JoinFormErrors errors={editor.errors} questions={editor.form.questions.custom} />

          <div className="flex items-center gap-3">
            <Button onClick={editor.save} disabled={!editor.isDirty || editor.isSaving}>
              {editor.isSaving && <Spinner />}
              Save questions
            </Button>
            {editor.isDirty && (
              <p className="text-sm text-muted-foreground">You have unsaved changes</p>
            )}
          </div>
        </>
      )}

      <UnsavedQuestionsDialog hasUnsavedChanges={editor.isDirty} />
    </section>
  );
}
