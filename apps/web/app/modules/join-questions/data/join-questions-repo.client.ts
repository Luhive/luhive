import type { JoinForm } from "~/modules/join-questions/model/join-form";
import type {
  JoinFormResponse,
  MemberJoinAnswers,
  PendingJoinQuestions,
  SaveJoinAnswersResponse,
  SaveJoinFormResponse,
} from "~/modules/join-questions/model/join-questions-responses";
import type { CustomQuestionFormAnswers } from "~/modules/events/components/registration/custom-question-fields";
import { Routes } from "~/shared/lib/routing/routes";

async function getJson<T>(path: string, communityId: string): Promise<T> {
  const response = await fetch(`${path}?communityId=${encodeURIComponent(communityId)}`);
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
  return (await response.json()) as T;
}

/** Refusals come back as a normal response, so the caller can show their message. */
async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return (await response.json()) as T;
}

export function findPendingJoinQuestions(communityId: string) {
  return getJson<PendingJoinQuestions | null>(Routes.api.community.joinAnswers, communityId);
}

export function saveJoinAnswers(communityId: string, answers: CustomQuestionFormAnswers) {
  return postJson<SaveJoinAnswersResponse>(Routes.api.community.joinAnswers, {
    communityId,
    answers,
  });
}

export function getJoinForm(communityId: string) {
  return getJson<JoinFormResponse>(Routes.api.community.joinForm, communityId);
}

export function saveJoinForm(communityId: string, form: JoinForm) {
  return postJson<SaveJoinFormResponse>(Routes.api.community.joinForm, { communityId, form });
}

export function getMemberJoinAnswers(communityId: string) {
  return getJson<MemberJoinAnswers>(Routes.api.community.memberAnswers, communityId);
}
