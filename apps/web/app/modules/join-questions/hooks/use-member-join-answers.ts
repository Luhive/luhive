import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getMemberJoinAnswers } from "~/modules/join-questions/data/join-questions-repo.client";

/** Adds each member's join answers once they arrive. Null `joinQuestions`: the community has no form. */
export function useMemberJoinAnswers<Member extends { id: string }>(
  communityId: string,
  members: Member[],
) {
  const { data } = useQuery({
    queryKey: ["member-join-answers", communityId],
    queryFn: () => getMemberJoinAnswers(communityId),
    retry: false,
    gcTime: 0,
    // New data sends the table back to its first page.
    refetchOnWindowFocus: false,
  });

  const membersWithAnswers = useMemo(
    () =>
      members.map((member) => ({
        ...member,
        joinAnswers: data?.answersByMembershipId[member.id] ?? null,
      })),
    [members, data],
  );

  return { members: membersWithAnswers, joinQuestions: data?.questions ?? null };
}
