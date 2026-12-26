import type { LoaderFunctionArgs } from "react-router";
import { findNextCommunityEvent } from "~/modules/recaps/data/recap-next-event-repo.server";
import { findVisibleRecap, listVisibleRecaps } from "~/modules/recaps/data/recap-repo.server";
import { RECAP_LANGUAGES } from "~/modules/recaps/model/recap-schema";
import { listRecapItems, toRecapArticle } from "~/modules/recaps/model/recap-views";
import type {
  RecapDetailLoaderData,
  RecapLanguage,
  RecapListLoaderData,
} from "~/modules/recaps/model/recap.types";
import { requestSupabaseContext } from "~/shared/lib/supabase/request-supabase-context.server";

export function loadRecapList(language: RecapLanguage): RecapListLoaderData {
  const recaps = listVisibleRecaps();
  return {
    language,
    languages: RECAP_LANGUAGES.filter((candidate) => recaps.some(({ text }) => text[candidate])),
    recaps: listRecapItems(recaps, language),
  };
}

/** 404 also for a recap that is not written in this language. */
export function loadRecapDetail(
  { params, context }: LoaderFunctionArgs,
  language: RecapLanguage,
): RecapDetailLoaderData {
  const found = findVisibleRecap(params.recapSlug ?? "");
  const recap = found && toRecapArticle(found, language);
  if (!recap) throw new Response("Recap not found", { status: 404 });

  const { supabase } = context.get(requestSupabaseContext);
  return { recap, nextEvent: findNextCommunityEvent(supabase, recap.communitySlug) };
}
