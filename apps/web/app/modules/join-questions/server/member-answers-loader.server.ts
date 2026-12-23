import type { LoaderFunctionArgs } from "react-router";
import { findManagedCommunity } from "~/modules/dashboard/server/managed-community.server";
import {
  findJoinForm,
  JoinQuestionsUnavailableError,
  listMemberAnswers,
} from "~/modules/join-questions/data/join-questions-repo.server";
import { hasQuestions } from "~/modules/join-questions/model/join-form";
import type { MemberJoinAnswers } from "~/modules/join-questions/model/join-questions-responses";
import { privateJson } from "~/shared/lib/http/private-json.server";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

const NO_FORM: MemberJoinAnswers = { questions: null, answersByMembershipId: {} };

export async function loader({ request, context }: LoaderFunctionArgs) {
  const communityId = new URL(request.url).searchParams.get("communityId");
  const managed = await findManagedCommunity(context, communityId);
  if (!managed) return privateJson(null, { status: 403 });

  const serviceClient = createServiceRoleClient();
  try {
    // A form that was turned off still shows the answers it collected.
    const form = await findJoinForm(serviceClient, managed.community.id);
    if (!form || !hasQuestions(form.questions)) return privateJson(NO_FORM);

    const rows = await listMemberAnswers(serviceClient, managed.community.id);
    return privateJson<MemberJoinAnswers>({
      questions: form.questions,
      answersByMembershipId: Object.fromEntries(
        rows.map(({ membershipId, answers }) => [membershipId, answers]),
      ),
    });
  } catch (error) {
    if (error instanceof JoinQuestionsUnavailableError) return privateJson(NO_FORM);
    throw error;
  }
}
