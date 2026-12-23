import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import type { CustomQuestionFormAnswers } from "~/modules/events/components/registration/custom-question-fields";
import type { DropdownOption } from "~/modules/events/model/event.types";
import {
  formatPhoneInputOnBlur,
  normalizePhoneInput,
  phoneInputError,
} from "~/modules/events/utils/custom-questions";
import { saveJoinAnswers } from "~/modules/join-questions/data/join-questions-repo.client";
import { rebuildJoinAnswers } from "~/modules/join-questions/model/join-answers";
import type { PendingJoinQuestions } from "~/modules/join-questions/model/join-questions-responses";

function withoutKey(errors: Record<string, string>, key: string) {
  const { [key]: _removed, ...rest } = errors;
  return rest;
}

export function useJoinAnswersForm({
  communityId,
  pending,
  onSaved,
}: {
  communityId: string;
  pending: PendingJoinQuestions;
  onSaved: () => void;
}) {
  const [questions, setQuestions] = useState(pending.questions);
  const [phone, setPhone] = useState(formatPhoneInputOnBlur(pending.savedPhone ?? ""));
  const [answers, setAnswers] = useState<CustomQuestionFormAnswers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: () => saveJoinAnswers(communityId, { ...answers, phone }),
    onSuccess: (response) => {
      if (response.success) return onSaved();
      if (response.questions) setQuestions(response.questions);
      setErrors(response.errors ?? {});
      setFailure(response.error);
    },
    onError: () => setFailure("Your answers were not saved. Try again."),
  });

  const changeAnswer = (
    questionId: string,
    value: string | DropdownOption | DropdownOption[],
  ) => {
    setAnswers((current) => ({ ...current, [questionId]: value }));
    setErrors((current) => withoutKey(current, questionId));
  };

  return {
    questions,
    phone,
    answers,
    errors,
    failure,
    isSaving: save.isPending,
    changeAnswer,
    toggleOption: (questionId: string, option: DropdownOption, isChecked: boolean) => {
      const current = answers[questionId];
      const chosen = Array.isArray(current) ? current : [];
      changeAnswer(
        questionId,
        isChecked ? [...chosen, option] : chosen.filter(({ id }) => id !== option.id),
      );
    },
    changePhone: (value: string) => {
      setPhone(normalizePhoneInput(value));
      setErrors((current) => withoutKey(current, "phone"));
    },
    checkPhone: () => {
      const error = phoneInputError(phone);
      if (error) setErrors((current) => ({ ...current, phone: error }));
      else setPhone(formatPhoneInputOnBlur(phone));
    },
    submit: () => {
      const found = rebuildJoinAnswers(questions, { ...answers, phone }).errors;
      setErrors(found);
      const hasErrors = Object.keys(found).length > 0;
      setFailure(hasErrors ? "Check the marked answers" : null);
      if (!hasErrors) save.mutate();
    },
  };
}
