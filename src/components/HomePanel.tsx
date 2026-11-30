import { Link } from "react-router";
import { UpcomingEventRow } from "@/components/CalendarEventRow";
import { useMyGroups } from "@/hooks/useMyGroups";
import { usePolls } from "@/stores/selectors";
import {
  buildEvents,
  formatUpcomingDay,
  getUpcomingEvents,
  todayKey,
} from "@/utils/calendar";
import { countResponded } from "@/utils/poll";

// 홈 오른쪽 패널(1280px 이상): 응답이 필요해요 + 다가오는 모임
export default function HomePanel() {
  const { myGroups, pendingPolls } = useMyGroups();
  const polls = usePolls();
  const today = todayKey();

  const myGroupIds = new Set(myGroups.map((g) => g.id));
  const groupById = new Map(myGroups.map((g) => [g.id, g]));
  // 달력과 같은 계산을 내 그룹 전체에
  const events = buildEvents(
    polls.filter((p) => myGroupIds.has(p.groupId)),
    myGroups,
  );
  const upcoming = getUpcomingEvents(events, today);

  return (
    <div className="flex flex-col gap-7">
      <section aria-labelledby="home-pending-title">
        <div className="flex h-8 items-baseline justify-between">
          <h2
            id="home-pending-title"
            className="text-[17px] font-bold tracking-tight"
          >
            응답이 필요해요
          </h2>
          <span className="text-[13px] text-subtext">
            {pendingPolls.length}개
          </span>
        </div>
        {pendingPolls.length === 0 ? (
          <p className="border-t border-line pt-4 text-[15px] text-subtext">
            지금은 응답할 모임이 없어요.
          </p>
        ) : (
          <ul>
            {pendingPolls.map((p) => {
              const group = groupById.get(p.groupId);
              const memberIds = group?.memberIds ?? [];
              return (
                <li key={p.id}>
                  <Link
                    to={`/groups/${p.groupId}/polls/${p.id}`}
                    className="flex min-h-16 items-center gap-3 border-t border-line py-2"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-[15px] font-bold">
                        {p.title}
                      </span>
                      <span className="truncate text-[13px] text-subtext">
                        {group?.name} · 후보 {p.options.length}개 ·
                        {memberIds.length}명 중 {countResponded(p, memberIds)}명
                        응답
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-bold underline underline-offset-[3px]">
                      응답하기
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="home-upcoming-title">
        <div className="flex h-8 items-baseline justify-between">
          <h2
            id="home-upcoming-title"
            className="text-[17px] font-bold tracking-tight"
          >
            다가오는 모임
          </h2>
          <span className="text-[13px] text-subtext">확정된 모임만</span>
        </div>
        {upcoming.length === 0 ? (
          <p className="border-t border-line pt-4 text-[15px] text-subtext">
            확정된 모임이 없어요.
          </p>
        ) : (
          <ul className="border-b border-line">
            {upcoming.map((e) => (
              <li key={e.key}>
                <UpcomingEventRow
                  event={e}
                  dayLabel={formatUpcomingDay(e.date, today)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
