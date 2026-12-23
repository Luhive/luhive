import type { LoaderFunctionArgs } from "react-router";
import { findManagedCommunity } from "~/modules/dashboard/server/managed-community.server";
import {
  findJoinForm,
  JoinQuestionsUnavailableError,
} from "~/modules/join-questions/data/join-questions-repo.server";
import { EMPTY_QUESTIONS } from "~/modules/join-questions/model/join-form";
import type { JoinFormResponse } from "~/modules/join-questions/model/join-questions-responses";
import { privateJson } from "~/shared/lib/http/private-json.server";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

export async function loader({ request, context }: LoaderFunctionArgs) {
  const communityId = new URL(request.url).searchParams.get("communityId");
  const managed = await findManagedCommunity(context, communityId);
  if (!managed) return privateJson(null, { status: 403 });

  try {
    const form = await findJoinForm(createServiceRoleClient(), managed.community.id);
    return privateJson<JoinFormResponse>({
      isAvailable: true,
      form: form ?? { isEnabled: false, questions: EMPTY_QUESTIONS },
    });
  } catch (error) {
    if (!(error instanceof JoinQuestionsUnavailableError)) throw error;
    return privateJson<JoinFormResponse>({ isAvailable: false });
  }
}
