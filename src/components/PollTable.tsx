import ResponseStatus from "@/components/ResponseStatus";
import { useHolidays } from "@/hooks/useHolidays";
import type { Member, TimeOption, VoteResponse } from "@/types/poll";
import { formatDate, formatTime } from "@/utils/date";
import { countYes } from "@/utils/poll";

type PollTableProps = {
  options: TimeOption[];
  members: Member[];
  currentUserId: string;
  recommendedIds: Set<string>;
  isHost: boolean;
  onRespond: (optionId: string, value: "yes" | "no") => void;
  onConfirm: (optionId: string) => void;
};

type MyResponseProps = {
  status: VoteResponse;
  optionLabel: string; // "12/19 (토) 오후 7:00" → 버튼 이름에 붙여요
  onRespond: (value: "yes" | "no") => void;
};

// 내 줄의 칸: 가능 / 불가능 버튼 (모바일 카드와 같은 색)
function MyResponse({ status, optionLabel, onRespond }: MyResponseProps) {
  const button = (value: "yes" | "no", label: string) => {
    const selected = status === value;
    const selectedStyle =
      value === "yes"
        ? "border-coral bg-coral text-plum font-bold"
        : "border-plum bg-plum text-white font-bold";
    return (
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${optionLabel} ${label}`}
        onClick={() => onRespond(value)}
        className={`h-11 flex-1 rounded-xl border-2 text-sm ${
          selected
            ? selectedStyle
            : "border-muted-line bg-white text-plum font-medium"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="flex gap-1.5">
      {button("yes", "가능")}
      {button("no", "불가능")}
    </div>
  );
}

// PC 투표 표: 줄 = 멤버, 칸 = 후보. 모바일은 CandidateCard (같은 응답·확정 함수를 써요)
export default function PollTable({
  options,
  members,
  currentUserId,
  recommendedIds,
  isHost,
  onRespond,
  onConfirm,
}: PollTableProps) {
  const getHoliday = useHolidays(
    options.map((o) => Number(o.date.slice(0, 4))),
  );

  // 내 줄을 맨 위로 (응답할 곳을 찾기 쉽게)
  const ordered = [...members].sort((a, b) =>
    a.id === currentUserId ? -1 : b.id === currentUserId ? 1 : 0,
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">후보 시간별 멤버 응답</caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="w-36 border-b border-line pr-3 pb-3 align-bottom text-[13px] font-bold text-subtext"
            >
              멤버
            </th>
            {options.map((o) => {
              const holiday = getHoliday(o.date);
              const recommended = recommendedIds.has(o.id);
              return (
                <th
                  key={o.id}
                  scope="col"
                  className={`min-w-[160px] border-b border-line px-3 pt-3 pb-3 align-bottom ${
                    recommended ? "bg-peach" : ""
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    {recommended && (
                      <span className="mb-1 inline-flex h-6 w-fit items-center gap-1 rounded-full bg-coral px-2 text-xs font-bold">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" />
                        </svg>
                        추천
                      </span>
                    )}
                    <span
                      className={`text-sm font-bold ${holiday ? "text-holiday-date" : "text-subtext"}`}
                    >
                      {formatDate(o.date)}
                      {holiday && ` · ${holiday}`}
                    </span>
                    <span className="text-xl leading-tight font-extrabold tracking-tight">
                      {formatTime(o.time)}
                    </span>
                    <span className="text-[13px] font-bold">
                      가능 {countYes(o, members)}/{members.length}명
                    </span>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {ordered.map((m) => {
            const isMe = m.id === currentUserId;
            return (
              <tr key={m.id} className={isMe ? "bg-cream" : ""}>
                <th
                  scope="row"
                  className="border-b border-line py-2.5 pr-3 pl-2 text-[15px] font-medium"
                >
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        isMe ? "bg-white" : "bg-cream"
                      }`}
                    >
                      {m.name.slice(0, 1)}
                    </span>
                    <span className="truncate">
                      {isMe ? `${m.name} (나)` : m.name}
                    </span>
                  </span>
                </th>
                {options.map((o) => {
                  const status = o.responses[m.id] ?? "pending";
                  return (
                    <td key={o.id} className="border-b border-line px-3 py-2.5">
                      {isMe ? (
                        <MyResponse
                          status={status}
                          optionLabel={`${formatDate(o.date)} ${formatTime(o.time)}`}
                          onRespond={(value) => onRespond(o.id, value)}
                        />
                      ) : (
                        <ResponseStatus status={status} />
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>

        {/* 확정 (만든 사람만) */}
        {isHost && (
          <tfoot>
            <tr>
              <th
                scope="row"
                className="pt-4 pr-3 pl-2 text-[13px] font-bold text-subtext"
              >
                확정
              </th>
              {options.map((o) => (
                <td key={o.id} className="px-3 pt-4">
                  <button
                    type="button"
                    onClick={() => onConfirm(o.id)}
                    aria-label={`${formatDate(o.date)} ${formatTime(o.time)}로 확정`}
                    className={`h-11 w-full rounded-full text-sm font-bold ${
                      recommendedIds.has(o.id)
                        ? "bg-plum text-white"
                        : "border-[1.5px] border-plum"
                    }`}
                  >
                    이 시간으로 확정
                  </button>
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
