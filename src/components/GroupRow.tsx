import { Link } from "react-router";
import type { Group, Poll } from "@/types/poll";
import { getAvatarColor } from "@/utils/avatarColor";
import { formatDate } from "@/utils/date";
import { summarizeGroupPolls } from "@/utils/poll";

type GroupRowProps = {
  group: Group;
  memberCount: number;
  polls: Poll[]; // 이 그룹의 투표
  currentUserId: string;
};

// PC 홈의 그룹 한 줄: 그룹 · 진행 중인 모임 · 응답 필요
export default function GroupRow({
  group,
  memberCount,
  polls,
  currentUserId,
}: GroupRowProps) {
  const { needsCount, featured, confirmed } = summarizeGroupPolls(
    polls,
    currentUserId,
  );

  return (
    <Link
      to={`/groups/${group.id}`}
      className="flex min-h-[72px] items-center gap-3 border-b border-line"
    >
      <span
        aria-hidden="true"
        className={`flex size-10 shrink-0 items-center justify-center rounded-[10px] text-base font-bold ${getAvatarColor(group.id)}`}
      >
        {group.name.slice(0, 1)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-base font-bold">{group.name}</span>
        <span className="text-[13px] text-subtext">멤버 {memberCount}명</span>
      </span>

      <span className="flex w-60 shrink-0 items-center gap-2 text-sm">
        {featured ? (
          <>
            <span
              aria-hidden="true"
              className={`size-2 shrink-0 rounded-full ${
                confirmed ? "bg-plum" : "border-[1.5px] border-plum"
              }`}
            />
            <span className="truncate">
              {confirmed
                ? `${featured.title} · ${formatDate(confirmed.date)} 확정`
                : `${featured.title} · 투표 중`}
            </span>
          </>
        ) : (
          <span className="text-faint">진행 중인 모임 없음</span>
        )}
      </span>

      <span className="flex w-28 shrink-0 justify-end">
        {needsCount > 0 && (
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-plum px-2.5 text-[13px] font-bold whitespace-nowrap text-white">
            <span className="size-2 rounded-full bg-coral" aria-hidden="true" />
            응답 필요 {needsCount}
          </span>
        )}
      </span>
    </Link>
  );
}
