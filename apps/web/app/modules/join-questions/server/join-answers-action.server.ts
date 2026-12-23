import type { ActionFunctionArgs } from "react-router";
import { z } from "zod";
import {
  createJoinAnswers,
  findJoinForm,
  hasJoinAnswers,
  JoinQuestionsUnavailableError,
} from "~/modules/join-questions/data/join-questions-repo.server";
import {
  rebuildJoinAnswers,
  submittedAnswersSchema,
} from "~/modules/join-questions/model/join-answers";
import type { SaveJoinAnswersResponse } from "~/modules/join-questions/model/join-questions-responses";
import { findOwnMembership } from "~/modules/join-questions/server/join-answers-access.server";
import { savePhone } from "~/modules/profile/data/profile-contacts-repo.server";
import { privateJson } from "~/shared/lib/http/private-json.server";
import { readJsonBody } from "~/shared/lib/http/read-json-body.server";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

/** Ten answers of 500 characters, with room for four-byte characters. */
const MAX_BODY_BYTES = 32 * 1024;

const bodySchema = z.object({ communityId: z.string(), answers: submittedAnswersSchema });

function fail(status: number, error: string, extra: object = {}) {
  return privateJson<SaveJoinAnswersResponse>({ success: false, error, ...extra }, { status });
}

/** Saves the signed-in member's answers, once. */
export async function action({ request, context }: ActionFunctionArgs) {
  if (request.method !== "POST") return fail(405, "Method not allowed");
  const body = bodySchema.safeParse(await readJsonBody(request, MAX_BODY_BYTES));
  if (!body.success) return fail(400, "These answers could not be read");

  const serviceClient = createServiceRoleClient();
  const membership = await findOwnMembership(context, serviceClient, body.data.communityId);
  if (!membership || membership.isManager) return fail(403, "Only members can answer");
  const { communityId, userId } = membership;

  try {
    if (await hasJoinAnswers(serviceClient, communityId, userId)) {
      return privateJson<SaveJoinAnswersResponse>({ success: true });
    }

    const form = await findJoinForm(serviceClient, communityId);
    if (!form?.isEnabled) return fail(404, "These questions are closed");

    const { answers, errors } = rebuildJoinAnswers(form.questions, body.data.answers);
    if (Object.keys(errors).length > 0) {
      return fail(422, "Check the marked answers", { errors, questions: form.questions });
    }

    const isStored = await createJoinAnswers(serviceClient, { communityId, userId, answers });
    if (isStored && answers.phone) await savePhone(serviceClient, userId, answers.phone);
    return privateJson<SaveJoinAnswersResponse>({ success: true });
  } catch (error) {
    if (error instanceof JoinQuestionsUnavailableError) return fail(404, "These questions are closed");
    throw error;
  }
}
