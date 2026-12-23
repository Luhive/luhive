import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { findPendingJoinQuestions } from "~/modules/join-questions/data/join-questions-repo.client";

function getPostponedKey(communityId: string) {
  return `join-questions-later:${communityId}`;
}

/** sessionStorage throws when the browser blocks site data. */
function isPostponedThisSession(communityId: string) {
  try {
    return sessionStorage.getItem(getPostponedKey(communityId)) !== null;
  } catch {
    return false;
  }
}

function rememberPostponed(communityId: string) {
  try {
    sessionStorage.setItem(getPostponedKey(communityId), "1");
  } catch {
    // The questions then come back on the next page load.
  }
}

/** Questions to show the signed-in member now. Loads after the page; a failure shows nothing. */
export function usePendingJoinQuestions(communityId: string) {
  // Closed until the browser says otherwise, so the server renders nothing.
  const [isClosed, setIsClosed] = useState(true);

  useEffect(() => {
    setIsClosed(isPostponedThisSession(communityId));
  }, [communityId]);

  const { data } = useQuery({
    queryKey: ["pending-join-questions", communityId],
    queryFn: () => findPendingJoinQuestions(communityId),
    enabled: !isClosed,
    retry: false,
    // Never replace the questions while someone is answering them, and never reuse old ones.
    staleTime: Infinity,
    gcTime: 0,
  });

  return {
    pending: isClosed ? null : (data ?? null),
    close: () => setIsClosed(true),
    postpone: () => {
      rememberPostponed(communityId);
      setIsClosed(true);
    },
  };
}
