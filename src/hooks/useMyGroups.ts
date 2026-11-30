import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useGroups, usePolls } from "@/stores/selectors";
import { needsMyResponse } from "@/utils/poll";

// 내가 속한 그룹과, 그 그룹들에서 내 응답이 필요한 투표
export function useMyGroups() {
  const currentUserId = useCurrentUser();
  const groups = useGroups();
  const polls = usePolls();

  const myGroups = groups.filter((g) => g.memberIds.includes(currentUserId));
  const myGroupIds = new Set(myGroups.map((g) => g.id));
  const pendingPolls = polls.filter(
    (p) => myGroupIds.has(p.groupId) && needsMyResponse(p, currentUserId),
  );

  return { myGroups, pendingPolls };
}
