import type { ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { findManagedCommunity } from "~/modules/dashboard/server/managed-community.server";
import {
  JoinQuestionsUnavailableError,
  saveJoinForm,
} from "~/modules/join-questions/data/join-questions-repo.server";
import { parseJoinForm } from "~/modules/join-questions/model/join-form";
import type { SaveJoinFormResponse } from "~/modules/join-questions/model/join-questions-responses";
import { privateJson } from "~/shared/lib/http/private-json.server";
import { readJsonBody } from "~/shared/lib/http/read-json-body.server";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

/** Ten questions with twenty options each, all at their longest. */
const MAX_BODY_BYTES = 128 * 1024;

const bodySchema = z.object({ communityId: z.string(), form: z.unknown() });

function fail(status: number, error: string, extra: object = {}) {
  return privateJson<SaveJoinFormResponse>({ success: false, error, ...extra }, { status });
}

export async function action({ request, context }: ActionFunctionArgs) {
  if (request.method !== "POST") return fail(405, "Method not allowed");
  const body = bodySchema.safeParse(await readJsonBody(request, MAX_BODY_BYTES));
  if (!body.success) return fail(400, "These questions could not be read");

  const managed = await findManagedCommunity(context, body.data.communityId);
  if (!managed) return fail(403, "Only the owner and admins can change these questions");

  const { form, errors } = parseJoinForm(body.data.form);
  if (!form) return fail(422, "Check the marked questions", { errors });

  try {
    await saveJoinForm(createServiceRoleClient(), managed.community.id, form);
    return privateJson<SaveJoinFormResponse>({ success: true, form });
  } catch (error) {
    if (error instanceof JoinQuestionsUnavailableError) return fail(503, "Not available yet");
    throw error;
  }
}
