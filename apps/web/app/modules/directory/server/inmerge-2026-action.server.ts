import type { ActionFunctionArgs } from "react-router";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";
import {
	LISTING,
	PROMPT_MAX_LENGTH,
	RUNS_PER_DAY,
} from "~/modules/directory/model/inmerge-2026-content";
import type { MatchActionData } from "~/modules/directory/model/matchmaker.types";
import { isDirectoryAiConfigured } from "~/modules/directory/server/directory-ai.server";
import {
	countRecentIntents,
	recordIntent,
} from "~/modules/directory/server/directory-repo.server";
import { findMatches } from "~/modules/directory/server/matchmaker.server";
import { listDirectoryPeople } from "~/modules/directory/server/people.server";

function readString(formData: FormData, key: string): string {
	const value = formData.get(key);
	return typeof value === "string" ? value.trim() : "";
}

/**
 * The matchmaker (docs/inmerge-2026-directory.md): signed in only, 10 runs a
 * day, each run stored as a dated intent. A run that fails is not stored, so it
 * does not use up one of the ten.
 */
export async function action({
	request,
	context,
}: ActionFunctionArgs): Promise<MatchActionData> {
	const { supabase, findAuthUser } = context.get(requestSupabaseContext);
	const formData = await request.formData();
	const user = await findAuthUser();

	if (!user) return { ok: false, reason: "signed_out" };
	const prompt = readString(formData, "prompt").slice(0, PROMPT_MAX_LENGTH);
	if (!prompt) return { ok: false, reason: "empty" };

	try {
		const used = await countRecentIntents(user.id);
		if (used >= RUNS_PER_DAY) return { ok: false, reason: "limit" };

		const matches = isDirectoryAiConfigured()
			? await findMatches({
					listing: LISTING,
					prompt,
					people: await listDirectoryPeople(LISTING),
				})
			: null;

		await recordIntent({
			listing: LISTING,
			userId: user.id,
			prompt,
			matchedSlugs: matches?.map((match) => match.slug) ?? [],
		});

		// The first prompt becomes the profile bio; an existing bio is never overwritten.
		const { data: profile } = await supabase
			.from("profiles")
			.select("bio")
			.eq("id", user.id)
			.maybeSingle();
		if (profile && !profile.bio?.trim()) {
			await supabase.from("profiles").update({ bio: prompt }).eq("id", user.id);
		}

		return { ok: true, runsLeft: RUNS_PER_DAY - used - 1, matches };
	} catch (error) {
		console.error("[directory] matchmaker run failed", error);
		return { ok: false, reason: "server" };
	}
}
