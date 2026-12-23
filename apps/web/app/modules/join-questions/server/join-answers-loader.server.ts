import type { LoaderFunctionArgs } from "react-router";
import {
  findJoinForm,
  hasJoinAnswers,
  JoinQuestionsUnavailableError,
} from "~/modules/join-questions/data/join-questions-repo.server";
import { hasQuestions } from "~/modules/join-questions/model/join-form";
import type { PendingJoinQuestions } from "~/modules/join-questions/model/join-questions-responses";
import { findOwnMembership } from "~/modules/join-questions/server/join-answers-access.server";
import { findSavedPhone } from "~/modules/profile/data/profile-contacts-repo.server";
import { privateJson } from "~/shared/lib/http/private-json.server";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

/** The questions the signed-in member still has to answer, or null. */
export async function loader({ request, context }: LoaderFunctionArgs) {
  const serviceClient = createServiceRoleClient();
  const communityId = new URL(request.url).searchParams.get("communityId");
  const membership = await findOwnMembership(context, serviceClient, communityId);
  if (!membership) return privateJson(null, { status: 403 });
  if (membership.isManager) return privateJson(null);

  try {
    const form = await findJoinForm(serviceClient, membership.communityId);
    if (!form?.isEnabled || !hasQuestions(form.questions)) return privateJson(null);
    if (await hasJoinAnswers(serviceClient, membership.communityId, membership.userId)) {
      return privateJson(null);
    }

    const { supabase } = context.get(requestSupabaseContext);
    return privateJson<PendingJoinQuestions>({
      questions: form.questions,
      savedPhone: form.questions.phone.enabled
        ? await findSavedPhone(supabase, membership.userId)
        : null,
    });
  } catch (error) {
    if (error instanceof JoinQuestionsUnavailableError) return privateJson(null);
    throw error;
  }
}
