import type { Member, Poll, TimeOption } from "@/types/poll";

// 이 후보 시간에 "가능"이라고 답한 멤버 수
export function countYes(option: TimeOption, members: Member[]): number {
  return members.filter((m) => option.responses[m.id] === "yes").length;
}

// 가능 인원이 가장 많은 후보 (동점이면 앞의 것)
export function getTopOption(
  options: TimeOption[],
  members: Member[],
): TimeOption {
  return options.reduce((best, o) =>
    countYes(o, members) > countYes(best, members) ? o : best,
  );
}

// 투표 중이고, 내가 아직 응답하지 않은 후보가 있으면 true
export function needsMyResponse(poll: Poll, userId: string): boolean {
  if (poll.confirmedOptionId) return false;
  return poll.options.some(
    (o) => (o.responses[userId] ?? "pending") === "pending",
  );
}

// 그룹 카드(모바일)와 그룹 줄(PC)이 같이 쓰는 요약
export function summarizeGroupPolls(polls: Poll[], currentUserId: string) {
  const needsCount = polls.filter((p) =>
    needsMyResponse(p, currentUserId),
  ).length;

  // 대표로 보여 줄 모임: 투표 중인 것 먼저, 없으면 확정된 것
  const featured =
    polls.find((p) => !p.confirmedOptionId) ??
    polls.find((p) => p.confirmedOptionId);

  const confirmed = featured?.options.find(
    (o) => o.id === featured.confirmedOptionId,
  );

  return { needsCount, featured, confirmed };
}

// 후보 중 하나라도 응답한 멤버 수 (투표 화면의 "아직 응답하지 않은 멤버"와 같은 기준)
export function countResponded(poll: Poll, memberIds: string[]) {
  return memberIds.filter((id) =>
    poll.options.some((o) => (o.responses[id] ?? "pending") !== "pending"),
  ).length;
}
