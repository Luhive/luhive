import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";
import type { CustomAnswerJson } from "~/modules/events/model/event.types";
import { parseJoinForm, type JoinForm } from "~/modules/join-questions/model/join-form";
import type { Database, Json } from "~/shared/models/database.types";

/** The members table loads at most this many rows too. */
const MEMBER_ANSWERS_LIMIT = 1_000;

/**
 * Stand-in for the tables added by migration 0028, which the generated types do not
 * have yet. Remove it once codegen has run after the migration reaches production.
 */
type DatabaseWithJoinQuestions = Database & {
  public: {
    Tables: {
      community_join_forms: {
        Row: { community_id: string; is_enabled: boolean; questions: Json; updated_at: string };
        Insert: { community_id: string; is_enabled: boolean; questions: Json; updated_at?: string };
        Update: { is_enabled?: boolean; questions?: Json; updated_at?: string };
        Relationships: [];
      };
      community_join_answers: {
        Row: { community_id: string; user_id: string; answers: Json; answered_at: string };
        Insert: { community_id: string; user_id: string; answers: Json; answered_at?: string };
        Update: { answers?: Json };
        Relationships: [
          {
            foreignKeyName: "community_join_answers_community_id_user_id_fkey";
            columns: ["community_id", "user_id"];
            isOneToOne: true;
            referencedRelation: "community_members";
            referencedColumns: ["community_id", "user_id"];
          },
        ];
      };
    };
  };
};

/** The code is live before the migration has run. */
export class JoinQuestionsUnavailableError extends Error {}

function toError({ code, message }: PostgrestError): Error {
  // Only the message: `details` can quote the row, which holds answers.
  const isMissingTable = code === "PGRST205" || code === "42P01";
  return isMissingTable ? new JoinQuestionsUnavailableError(message) : new Error(message);
}

/** Every function here needs the service role: nobody else can read these tables. */
function withJoinQuestions(serviceClient: SupabaseClient<Database>) {
  return serviceClient as unknown as SupabaseClient<DatabaseWithJoinQuestions>;
}

export async function findJoinForm(
  serviceClient: SupabaseClient<Database>,
  communityId: string,
): Promise<JoinForm | null> {
  const { data, error } = await withJoinQuestions(serviceClient)
    .from("community_join_forms")
    .select("is_enabled, questions")
    .eq("community_id", communityId)
    .maybeSingle();
  if (error) throw toError(error);
  if (!data) return null;

  const { form } = parseJoinForm({ isEnabled: data.is_enabled, questions: data.questions });
  if (!form) console.error("Ignoring an invalid join form for community", communityId);
  return form;
}

export async function saveJoinForm(
  serviceClient: SupabaseClient<Database>,
  communityId: string,
  form: JoinForm,
) {
  const { error } = await withJoinQuestions(serviceClient)
    .from("community_join_forms")
    .upsert({
      community_id: communityId,
      is_enabled: form.isEnabled,
      questions: form.questions as unknown as Json,
      updated_at: new Date().toISOString(),
    });
  if (error) throw toError(error);
}

export async function hasJoinAnswers(
  serviceClient: SupabaseClient<Database>,
  communityId: string,
  userId: string,
): Promise<boolean> {
  const { data, error } = await withJoinQuestions(serviceClient)
    .from("community_join_answers")
    .select("user_id")
    .eq("community_id", communityId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw toError(error);
  return data !== null;
}

/** Keeps the first answers when the member has already answered. Returns whether these were stored. */
export async function createJoinAnswers(
  serviceClient: SupabaseClient<Database>,
  { communityId, userId, answers }: { communityId: string; userId: string; answers: CustomAnswerJson },
): Promise<boolean> {
  const { data, error } = await withJoinQuestions(serviceClient)
    .from("community_join_answers")
    .upsert(
      { community_id: communityId, user_id: userId, answers: answers as unknown as Json },
      { onConflict: "community_id,user_id", ignoreDuplicates: true },
    )
    .select("user_id");
  if (error) throw toError(error);
  return data.length > 0;
}

/** Newest members first, as in the members table. */
export async function listMemberAnswers(
  serviceClient: SupabaseClient<Database>,
  communityId: string,
): Promise<{ membershipId: string; answers: CustomAnswerJson }[]> {
  const { data, error } = await withJoinQuestions(serviceClient)
    .from("community_join_answers")
    // Ordering by joined_at only works when it is selected too.
    .select("answers, community_members!inner(id, joined_at)")
    .eq("community_id", communityId)
    .order("community_members(joined_at)", { ascending: false })
    .limit(MEMBER_ANSWERS_LIMIT);
  if (error) throw toError(error);
  return data.map((row) => ({
    membershipId: row.community_members.id,
    answers: row.answers as unknown as CustomAnswerJson,
  }));
}
