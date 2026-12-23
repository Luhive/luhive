import { useQueryClient } from "@tanstack/react-query";
import { useSubmit } from "react-router";
import { clearEventRegistrationSessionState } from "~/modules/events/hooks/use-event-registration-query";
import { useSetCurrentUserCache } from "~/shared/hooks/use-current-user-query";
import { Routes } from "~/shared/lib/routing/routes";

export function useClubLogout() {
  const submit = useSubmit();
  const queryClient = useQueryClient();
  const setCurrentUserCache = useSetCurrentUserCache();

  return function logOut() {
    setCurrentUserCache(null, false);
    clearEventRegistrationSessionState(queryClient, { revalidate: false });
    submit({ returnTo: Routes.home }, { method: "post", action: Routes.logout });
  };
}
