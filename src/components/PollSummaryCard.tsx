import { Link } from "react-router";
import type { Member, Poll } from "@/types/poll";
import { formatDate, formatTime } from "@/utils/date";
import { countYes, getTopOption, needsMyResponse } from "@/utils/poll";

type PollSummaryCardProps = {
  poll: Poll;
  members: Member[];
  currentUserId: string;
};

// PC 줄의 바깥 모양 (시안 PC A안 · 3). 모바일에서는 숨기고 카드를 보여 줘요
const ROW_CLASS =
  "hidden min-h-[84px] items-center gap-4 border-t border-line py-3 md:flex";

// PC 줄 오른쪽 상태: 꽉 찬 점 = 확정, 빈 원 = 투표 중. 글자로도 같이 알려요
function StatusLabel({ confirmed }: { confirmed: boolean }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-bold">
      <span
        aria-hidden="true"
        className={`size-2 shrink-0 rounded-full ${
          confirmed ? "bg-plum" : "border-[1.5px] border-plum"
        }`}
      />
      {confirmed ? "확정" : "투표 중"}
    </span>
  );
}

function Chevron() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0 text-subtext"
    >
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

// 모바일은 크림색 카드, PC(md 이상)는 선으로 나눈 줄
export default function PollSummaryCard({
  poll,
  members,
  currentUserId,
}: PollSummaryCardProps) {
  const to = `/groups/${poll.groupId}/polls/${poll.id}`;
  const confirmed = poll.options.find((o) => o.id === poll.confirmedOptionId);

  // 확정된 투표
  if (confirmed) {
    const when = `${formatDate(confirmed.date)} ${formatTime(confirmed.time)}`;
    return (
      <>
        {/* 모바일: 카드 */}
        <Link
          to={to}
          className="flex flex-col gap-2.5 rounded-3xl bg-cream p-4 md:hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[19px] font-bold tracking-tight">
              {poll.title}
            </span>
            <span className="inline-flex h-[26px] items-center gap-1 rounded-full bg-plum pr-2.5 pl-2 text-[13px] font-bold text-white">
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
              확정
            </span>
          </div>
          <span className="text-sm font-bold">{when}</span>
        </Link>

        {/* PC: 줄 */}
        <Link to={to} className={ROW_CLASS}>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-[17px] font-bold">{poll.title}</span>
            <span className="text-[13px] text-subtext">{when}</span>
          </span>
          <StatusLabel confirmed />
          <Chevron />
        </Link>
      </>
    );
  }

  // 투표 중
  const isAnswered = (memberId: string) =>
    poll.options.some(
      (o) => (o.responses[memberId] ?? "pending") !== "pending",
    );
  const respondedCount = members.filter((m) => isAnswered(m.id)).length;
  const top = getTopOption(poll.options, members);
  const needs = needsMyResponse(poll, currentUserId);

  const progress = `후보 ${poll.options.length}개 · ${members.length}명 중 ${respondedCount}명 응답`;
  const topText = `가장 많은 시간 ${formatDate(top.date)} ${formatTime(top.time)} · ${countYes(top, members)}/${members.length}명`;

  return (
    <>
      {/* 모바일: 카드 */}
      <Link
        to={to}
        className="flex flex-col gap-3 rounded-3xl bg-cream p-4 md:hidden"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[19px] font-bold tracking-tight">
            {poll.title}
          </span>
          <span className="inline-flex h-[26px] items-center rounded-full bg-peach px-2.5 text-[13px] font-bold">
            투표 중
          </span>
        </div>
        <div className="flex flex-col gap-1 text-sm text-subtext">
          <span>{progress}</span>
          <span className="font-bold text-plum">{topText}</span>
        </div>
        {needs && (
          <span className="inline-flex h-8 items-center gap-1.5 self-start rounded-full bg-plum px-3 text-[13px] font-bold text-white">
            <span className="size-2 rounded-full bg-coral" aria-hidden="true" />
            내 응답이 필요해요
          </span>
        )}
      </Link>

      {/* PC: 줄 */}
      <Link to={to} className={ROW_CLASS}>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[17px] font-bold">{poll.title}</span>
          <span className="truncate text-[13px] text-subtext">{progress}</span>
          <span className="truncate text-[13px] font-bold">{topText}</span>
        </span>
        {needs && (
          <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-plum px-2.5 text-[13px] font-bold whitespace-nowrap text-white">
            <span className="size-2 rounded-full bg-coral" aria-hidden="true" />
            내 응답 필요
          </span>
        )}
        <StatusLabel confirmed={false} />
        <Chevron />
      </Link>
    </>
  );
}
