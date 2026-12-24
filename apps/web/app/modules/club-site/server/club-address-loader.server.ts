import type { LoaderFunctionArgs } from "react-router";
import { findClubHostname } from "~/modules/club-site/data/club-site-repo.server";
import type { ClubAddress } from "~/modules/club-site/model/club-site.types";
import { findManagedCommunity } from "~/modules/dashboard/server/managed-community.server";
import { privateJson } from "~/shared/lib/http/private-json.server";
import { createServiceRoleClient } from "~/shared/lib/supabase/server";

/** The community's own address for its dashboard, or null when visitors use luhive.com. */
export async function loader({ request, context }: LoaderFunctionArgs) {
  const communityId = new URL(request.url).searchParams.get("communityId");
  const managed = await findManagedCommunity(context, communityId);
  if (!managed) return privateJson(null, { status: 403 });

  const hostname = await findClubHostname(createServiceRoleClient(), managed.community.id);
  return privateJson<ClubAddress | null>(
    hostname ? { communitySlug: managed.community.slug, hostname } : null,
  );
}
