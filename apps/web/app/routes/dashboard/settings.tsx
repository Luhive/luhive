export { action } from "~/modules/dashboard/server/notification-settings-action.server";
export { loader } from "~/modules/dashboard/server/notification-settings-loader.server";
export { meta } from "~/modules/dashboard/model/settings-meta";

import { useLoaderData } from "react-router";
import { NotificationSettings } from "~/modules/dashboard/components/notification-settings";
import { useDashboardContext } from "~/modules/dashboard/hooks/use-dashboard-context";
import { JoinQuestionsSettings } from "~/modules/join-questions/components/join-questions-settings";
import type { NotificationSettingsLoaderData } from "~/modules/dashboard/model/dashboard-types";

export default function DashboardSettings() {
  const { notifyRegistrations } =
    useLoaderData<NotificationSettingsLoaderData>();
  const { community } = useDashboardContext();

  return (
    <div className="space-y-14 py-4 px-4 md:px-6">
      <NotificationSettings notifyRegistrations={notifyRegistrations} />
      <JoinQuestionsSettings key={community.id} communityId={community.id} />
    </div>
  );
}
