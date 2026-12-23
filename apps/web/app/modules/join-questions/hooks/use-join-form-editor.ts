import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { CustomQuestionJson } from "~/modules/events/model/event.types";
import {
  getJoinForm,
  saveJoinForm,
} from "~/modules/join-questions/data/join-questions-repo.client";
import {
  EMPTY_QUESTIONS,
  parseJoinForm,
  type JoinForm,
  type JoinFormError,
} from "~/modules/join-questions/model/join-form";
import type { JoinFormResponse } from "~/modules/join-questions/model/join-questions-responses";

const SAVE_FAILED: JoinFormError = { questionId: null, message: "Not saved. Try again." };

export function useJoinFormEditor(communityId: string, { onSaved }: { onSaved: () => void }) {
  const queryClient = useQueryClient();
  const queryKey = ["join-form", communityId];
  const { data, isError, dataUpdatedAt } = useQuery({
    queryKey,
    queryFn: () => getJoinForm(communityId),
    // A reload in the background would discard what the owner is typing.
    staleTime: Infinity,
    gcTime: 0,
  });

  const saved = data?.isAvailable ? data.form : null;
  /** Null while nothing has been changed. */
  const [draft, setDraft] = useState<JoinForm | null>(null);
  const [errors, setErrors] = useState<JoinFormError[]>([]);
  const form = draft ?? saved;

  const save = useMutation({
    mutationFn: (next: JoinForm) => saveJoinForm(communityId, next),
    onSuccess: (response) => {
      if (!response.success) {
        setErrors(response.errors ?? [{ questionId: null, message: response.error }]);
        return;
      }
      const next: JoinFormResponse = { isAvailable: true, form: response.form };
      queryClient.setQueryData(queryKey, next);
      setDraft(null);
      onSaved();
    },
    onError: () => setErrors([SAVE_FAILED]),
  });

  const change = (patch: Partial<JoinForm>) => {
    if (!form) return;
    setDraft({ ...form, ...patch });
    setErrors([]);
  };

  return {
    status: isError ? "failed" : !data ? "loading" : data.isAvailable ? "ready" : "unavailable",
    form,
    /** Changes when a saved form arrives: the builder keeps its own copy and must start over. */
    savedVersion: dataUpdatedAt,
    errors,
    isDirty: draft !== null && JSON.stringify(draft) !== JSON.stringify(saved),
    isSaving: save.isPending,
    setIsEnabled: (isEnabled: boolean) => change({ isEnabled }),
    setQuestions: (questions: CustomQuestionJson | null) =>
      change({ questions: questions ?? EMPTY_QUESTIONS }),
    save: () => {
      if (!form) return;
      const parsed = parseJoinForm(form);
      setErrors(parsed.errors ?? []);
      if (parsed.form) save.mutate(parsed.form);
    },
  } as const;
}
