import ResponseStatus from "@/components/ResponseStatus";
import { useHolidays } from "@/hooks/useHolidays";
import type { Member, TimeOption, VoteResponse } from "@/types/poll";
import { formatDate, formatTime } from "@/utils/date";
import { countYes } from "@/utils/poll";

const MEMBER_COL = 168; // 멤버 칸 폭 (시안)
const MIN_OPTION_COL = 160; // 후보 칸 최소 폭. 후보가 많으면 이보다 좁아지지 않고 가로로 스크롤
const MAX_OPTION_COL = 240; // 후보 칸 최대 폭. 후보가 적어도 버튼이 끝없이 늘어나지 않게

type PollTableProps = {
  options: TimeOption[];
  members: Member[];
  currentUserId: string;
  hostId: string; // 투표를 만든 사람 (확정할 수 있는 사람)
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

// 내 줄의 칸: 가능 / 불가능 버튼. 색은 모바일 카드와 같게, 모양은 시안의 알약형
function MyResponse({ status, optionLabel, onRespond }: MyResponseProps) {
  const button = (value: "yes" | "no", label: string) => {
    const selected = status === value;
    const selectedStyle =
      value === "yes"
        ? "border-coral bg-coral text-plum"
        : "border-plum bg-plum text-white";
    return (
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${optionLabel} ${label}`}
        onClick={() => onRespond(value)}
        className={`flex h-11 flex-1 items-center justify-center gap-1 rounded-full border-[1.5px] text-sm font-bold ${
          selected ? selectedStyle : "border-muted-line bg-white text-plum"
        }`}
      >
        {selected && value === "yes" && (
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        )}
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
  hostId,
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
      <table
        className="w-full table-fixed border-collapse text-left"
        style={{
          minWidth: MEMBER_COL + options.length * MIN_OPTION_COL,
          maxWidth: MEMBER_COL + options.length * MAX_OPTION_COL,
        }}
      >
        <caption className="sr-only">후보 시간별 멤버 응답</caption>
        <colgroup>
          <col style={{ width: MEMBER_COL }} />
          {options.map((o) => (
            <col key={o.id} />
          ))}
        </colgroup>

        <thead>
          <tr className="border-b border-line">
            <th
              scope="col"
              className="pb-2.5 align-bottom text-[13px] font-normal text-subtext"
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
                  className="border-l border-line px-3 pt-2 pb-2.5 align-bottom font-normal"
                >
                  {/* 위 칸: 가장 많은 후보에만 글자, 나머지는 같은 높이로 비워 둬요 */}
                  <span className="flex h-[18px] items-center gap-1.5 text-xs font-bold">
                    {recommended && (
                      <>
                        <span
                          aria-hidden="true"
                          className="size-2 rounded-full bg-plum"
                        />
                        가장 많아요
                      </>
                    )}
                  </span>
                  <span className="flex min-w-0 items-baseline gap-1.5">
                    <span
                      className={`shrink-0 text-lg font-bold ${holiday ? "text-holiday-date" : ""}`}
                    >
                      {formatDate(o.date)}
                    </span>
                    {holiday && (
                      <span className="truncate text-xs font-bold text-holiday-text">
                        {holiday}
                      </span>
                    )}
                  </span>
                  <span className="block text-[13px] text-subtext">
                    {formatTime(o.time)} · 가능 {countYes(o, members)}/
                    {members.length}명
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {ordered.map((m) => {
            const isMe = m.id === currentUserId;
            return (
              <tr key={m.id} className="border-b border-line">
                <th scope="row" className="h-[60px] pr-3 text-[15px] font-bold">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate">{m.name}</span>
                    {isMe && (
                      <span className="shrink-0 text-[13px] font-medium text-subtext">
                        나
                      </span>
                    )}
                    {m.id === hostId && (
                      <span className="inline-flex h-[22px] shrink-0 items-center rounded-full border border-plum px-2 text-xs font-bold">
                        만든 사람
                      </span>
                    )}
                  </span>
                </th>
                {options.map((o) => {
                  const status = o.responses[m.id] ?? "pending";
                  return (
                    <td
                      key={o.id}
                      className="h-[60px] border-l border-line px-3"
                    >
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
                className="h-[72px] pr-3 text-[13px] font-normal text-subtext"
              >
                만든 사람만 눌러요
              </th>
              {options.map((o) => (
                <td key={o.id} className="h-[72px] border-l border-line px-3">
                  <button
                    type="button"
                    onClick={() => onConfirm(o.id)}
                    aria-label={`${formatDate(o.date)} ${formatTime(o.time)}로 확정`}
                    className={`h-11 w-full rounded-full text-sm font-bold ${
                      recommendedIds.has(o.id)
                        ? "bg-coral"
                        : "border-[1.5px] border-plum"
                    }`}
                  >
                    확정하기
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
