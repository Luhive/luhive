import type { LoaderFunctionArgs } from "react-router";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";
import type {
	DirectoryPerson,
	DirectoryViewer,
} from "~/modules/directory/model/directory.types";
import {
	LISTING,
	RUNS_PER_DAY,
} from "~/modules/directory/model/inmerge-2026-content";
import { countRecentIntents } from "~/modules/directory/server/directory-repo.server";
import { listDirectoryPeople } from "~/modules/directory/server/people.server";

export type Inmerge2026LoaderData = {
	/** Everyone for signed-in viewers; only publicly confirmed people otherwise. */
	people: DirectoryPerson[];
	/** People held back until sign-in. Zero for signed-in viewers. */
	lockedCount: number;
	/** Null for signed-out visitors. */
	viewer: DirectoryViewer | null;
};

/**
 * Sources that show the person is publicly attending: INMerge's own speaker
 * pages and agenda, or a post the person made themselves. Everyone else (taken
 * from the attendee list or a profile) never said so in public, so they are
 * kept out of the open, crawlable page and shown only to signed-in viewers.
 */
const PUBLIC_SOURCE_LABELS: ReadonlySet<string> = new Set([
	"INMerge speaker page",
	"INMerge agenda",
	"LinkedIn or X post",
]);

type Payload = {
	source: DirectoryPerson[];
	everyone: DirectoryPerson[];
	open: DirectoryPerson[];
};

let payload: Payload | null = null;

async function pagePeople(): Promise<Payload> {
	const source = await listDirectoryPeople(LISTING);
	// Rebuilt only when the people cache hands out a new list.
	if (payload?.source !== source) {
		// The page shows the summary only where there is no bio, so it is not sent twice.
		const everyone = source.map((person) =>
			person.bio ? { ...person, summary: "" } : person,
		);
		payload = {
			source,
			everyone,
			open: everyone.filter((person) =>
				PUBLIC_SOURCE_LABELS.has(person.sourceLabel),
			),
		};
	}
	return payload;
}

/** The counter is a nicety on the page; the action that spends a run checks again. */
async function runsLeft(userId: string): Promise<number | null> {
	try {
		return Math.max(0, RUNS_PER_DAY - (await countRecentIntents(userId)));
	} catch (error) {
		console.error("[directory] could not read limit", error);
		return null;
	}
}

export async function loader({
	context,
}: LoaderFunctionArgs): Promise<Inmerge2026LoaderData> {
	const { everyone, open } = await pagePeople();
	const { supabase, findAuthUser } = context.get(requestSupabaseContext);

	// Free for anonymous visitors: with no session cookie, findAuthUser resolves without a call.
	const user = await findAuthUser();
	if (!user) {
		return {
			people: open,
			lockedCount: everyone.length - open.length,
			viewer: null,
		};
	}

	const [profile, left] = await Promise.all([
		supabase.from("profiles").select("bio").eq("id", user.id).maybeSingle(),
		runsLeft(user.id),
	]);

	return {
		people: everyone,
		lockedCount: 0,
		viewer: {
			bio: profile.data?.bio?.trim() || null,
			runsLeft: left,
		},
	};
}
