import { useState } from "react";
import { useSearchParams } from "react-router";
import { DayEventRow, UpcomingEventRow } from "@/components/CalendarEventRow";
import PageHeader from "@/components/PageHeader";
import PageWithPanel from "@/components/PageWithPanel";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useGroups, usePolls } from "@/stores/selectors";
import {
  WEEKDAYS,
  buildEvents,
  formatUpcomingDay,
  getMonthCells,
  getUpcomingEvents,
  todayKey,
  type CalendarEvent,
} from "@/utils/calendar";
import { formatDateLong } from "@/utils/date";
import { useHolidays } from "@/hooks/useHolidays";
import PageContainer from "@/components/PageContainer";

// PC 날짜 칸에 이름으로 보여 줄 일정 수. 넘으면 +N
const MAX_CELL_EVENTS = 2;

type FilterChipProps = {
  label: string;
  active: boolean;
  onClick: () => void;
};

// 보이는 칩은 36px, 누르는 영역은 바깥 버튼 44px
function FilterChip({ label, active, onClick }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="flex h-11 shrink-0 items-center px-1"
    >
      <span
        className={`block h-9 max-w-[168px] truncate rounded-full border px-3.5 text-sm leading-[34px] ${
          active
            ? "border-plum bg-plum font-bold text-white"
            : "border-line bg-white font-medium"
        }`}
      >
        {label}
      </span>
    </button>
  );
}

// 이전 달 / 다음 달 버튼 (모바일 머리와 PC 헤더가 같이 써요)
function MonthNav({
  onMove,
  className = "",
}: {
  onMove: (diff: number) => void;
  className?: string;
}) {
  return (
    <div className={`flex gap-1 ${className}`}>
      <button
        type="button"
        aria-label="이전 달"
        onClick={() => onMove(-1)}
        className="flex size-11 items-center justify-center"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="다음 달"
        onClick={() => onMove(1)}
        className="flex size-11 items-center justify-center"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}

// 범례. 모바일은 달력 아래, PC는 칩 오른쪽에 (PC만 공휴일 표시까지)
function Legend({
  withHoliday = false,
  className = "",
}: {
  withHoliday?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`items-center gap-3.5 text-[13px] text-subtext md:gap-4 ${className}`}
    >
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-plum" aria-hidden="true" />
        확정
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className="size-2 rounded-full border-[1.5px] border-plum"
          aria-hidden="true"
        />
        투표 중 후보
      </span>
      {withHoliday && (
        <span className="inline-flex items-center gap-1.5">
          <b aria-hidden="true" className="text-holiday-date">
            25
          </b>
          공휴일
        </span>
      )}
    </div>
  );
}

type SelectedDaySectionProps = {
  titleId: string; // 본문과 패널에 두 번 그려져서 id를 따로 받아요
  date: string;
  isToday: boolean;
  holiday?: string | null;
  events: CalendarEvent[];
  className?: string;
};

// 선택한 날의 일정
function SelectedDaySection({
  titleId,
  date,
  isToday,
  holiday,
  events,
  className = "",
}: SelectedDaySectionProps) {
  return (
    <section aria-labelledby={titleId} className={className}>
      <div className="flex min-h-7 flex-wrap items-baseline gap-x-2">
        <h2 id={titleId} className="text-[17px] font-bold tracking-tight">
          {formatDateLong(date)}
        </h2>
        {isToday && <span className="text-[13px] text-subtext">오늘</span>}
        {holiday && (
          <span className="text-[13px] font-bold text-holiday-text">
            공휴일 · {holiday}
          </span>
        )}
      </div>

      {events.length === 0 ? (
        <p className="border-t border-line pt-4 pb-1 text-[15px] text-subtext">
          이 날은 잡힌 모임이 없어요.
        </p>
      ) : (
        <ul>
          {events.map((e) => (
            <li key={e.key}>
              <DayEventRow event={e} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

type UpcomingSectionProps = {
  titleId: string;
  events: CalendarEvent[];
  today: string;
  className?: string;
};

// 다가오는 모임: 오늘부터 확정된 것만 5개
function UpcomingSection({
  titleId,
  events,
  today,
  className = "",
}: UpcomingSectionProps) {
  return (
    <section aria-labelledby={titleId} className={className}>
      <div className="flex h-7 items-baseline justify-between">
        <h2 id={titleId} className="text-[17px] font-bold tracking-tight">
          다가오는 모임
        </h2>
        <span className="text-[13px] text-subtext">확정된 모임만</span>
      </div>

      {events.length === 0 ? (
        <div className="border-t border-line pt-4 pb-1">
          <p className="text-[15px] text-subtext">확정된 모임이 없어요.</p>
          <p className="mt-1 text-[13px] text-subtext">
            투표가 끝나면 여기에 보여요.
          </p>
        </div>
      ) : (
        <ul>
          {events.map((e) => (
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
  );
}

function CalendarPage() {
  const currentUserId = useCurrentUser();
  const groups = useGroups();
  const polls = usePolls();
  const [searchParams, setSearchParams] = useSearchParams();

  const today = todayKey();
  const [view, setView] = useState(() => {
    const [year, month] = today.split("-").map(Number);
    return { year, month };
  });
  const [selected, setSelected] = useState(today);
  // 보고 있는 달과 선택한 날의 연도 공휴일.
  const getHoliday = useHolidays([view.year, Number(selected.slice(0, 4))]);
  const myGroups = groups.filter((g) => g.memberIds.includes(currentUserId));

  // URL의 ?group= 값. 내 그룹에 없는 id(나간 그룹 등)면 "전체"로
  const groupParam = searchParams.get("group");
  const activeGroupId = myGroups.some((g) => g.id === groupParam)
    ? groupParam
    : null;

  const visibleGroups = activeGroupId
    ? myGroups.filter((g) => g.id === activeGroupId)
    : myGroups;
  const visibleGroupIds = new Set(visibleGroups.map((g) => g.id));
  const events = buildEvents(
    polls.filter((p) => visibleGroupIds.has(p.groupId)),
    visibleGroups,
  );
  const upcoming = getUpcomingEvents(events, today);

  const cells = getMonthCells(view.year, view.month);

  // 7칸씩 끊어서 주(week)별로. 모바일은 주마다 위 선을 화면 끝까지 그으려고
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7),
  );

  const selectedEvents = events[selected] ?? [];
  const selectedHoliday = getHoliday(selected);

  function moveMonth(diff: number) {
    const d = new Date(view.year, view.month - 1 + diff, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() + 1 });
  }

  function selectGroup(groupId: string | null) {
    // replace: 칩을 누를 때마다 방문 기록이 쌓이지 않게
    setSearchParams(groupId ? { group: groupId } : {}, { replace: true });
  }

  return (
    <PageContainer wide>
      <PageHeader
        title={
          // 달마다 글자 폭이 달라도 화살표가 움직이지 않게, 가장 긴 "YYYY년 12월" 폭을 미리 잡아 둬요
          <span className="inline-grid tabular-nums">
            <span
              aria-hidden="true"
              className="invisible col-start-1 row-start-1"
            >
              {view.year}년 12월
            </span>
            <span className="col-start-1 row-start-1">
              {view.year}년 {view.month}월
            </span>
          </span>
        }
        titleAside={<MonthNav onMove={moveMonth} />}
      />

      <PageWithPanel
        panel={
          <div className="flex flex-col gap-7">
            <SelectedDaySection
              titleId="panel-selected-title"
              date={selected}
              isToday={selected === today}
              holiday={selectedHoliday}
              events={selectedEvents}
            />
            <UpcomingSection
              titleId="panel-upcoming-title"
              events={upcoming}
              today={today}
            />
          </div>
        }
      >
        <div className="px-5 pt-5 md:px-8 md:pt-1">
          {/* 월 이동 (모바일). PC에서는 PC 헤더가 대신해요 */}
          <div className="flex h-11 items-center justify-between md:hidden">
            <h1 className="text-[28px] font-extrabold tracking-tight">
              {view.year}년 {view.month}월
            </h1>
            <MonthNav onMove={moveMonth} className="-mr-2.5" />
          </div>

          {/* 모바일: 칩만 / PC: 왼쪽 칩 + 오른쪽 범례 한 줄 */}
          <div className="md:flex md:h-[52px] md:items-center md:gap-4">
            {/* 그룹 필터: 그룹이 2개 이상일 때만 */}
            {myGroups.length > 1 && (
              <div
                role="group"
                aria-label="그룹별로 보기"
                className="-mx-5 mt-2 flex overflow-x-auto px-4 md:mx-0 md:mt-0 md:-ml-1 md:min-w-0 md:flex-1 md:px-0"
              >
                <FilterChip
                  label="전체"
                  active={activeGroupId === null}
                  onClick={() => selectGroup(null)}
                />
                {myGroups.map((g) => (
                  <FilterChip
                    key={g.id}
                    label={g.name}
                    active={activeGroupId === g.id}
                    onClick={() => selectGroup(g.id)}
                  />
                ))}
              </div>
            )}
            <Legend
              withHoliday
              className="hidden h-9 shrink-0 md:ml-auto md:flex"
            />
          </div>

          {/* 달력 표. PC는 바깥 위·왼쪽 선 + 칸마다 오른쪽·아래 선 = 칸마다 네모 */}
          <div className="mt-1 border-line md:border-t md:border-l">
            {/* 요일: 일요일만 빨간색 */}
            <div
              className="grid h-7 grid-cols-7 items-center border-line md:border-r md:border-b"
              aria-hidden="true"
            >
              {WEEKDAYS.map((w, i) => (
                <span
                  key={w}
                  className={`text-center text-[13px] font-bold md:px-2 md:text-left ${
                    i === 0 ? "text-holiday-date" : "text-subtext"
                  }`}
                >
                  {w}
                </span>
              ))}
            </div>

            {/* 날짜 칸: 모바일은 주마다 화면 끝까지 위 선, 맨 아래 선 */}
            <div className="-mx-5 border-b border-line md:mx-0 md:border-b-0">
              {weeks.map((week) => (
                <div
                  key={week[0].date}
                  className="grid grid-cols-7 border-t border-line px-5 md:border-t-0 md:px-0"
                >
                  {week.map((cell, i) => {
                    if (!cell.inMonth) {
                      return (
                        <span
                          key={cell.date}
                          aria-hidden="true"
                          className="flex h-[54px] flex-col items-center md:h-24 md:items-start md:border-r md:border-b md:border-line md:px-1.5 md:pt-1.5"
                        >
                          <span className="mt-[3px] flex size-8 items-center justify-center text-[15px] font-medium text-dim md:mt-0 md:size-[26px] md:text-[13px]">
                            {cell.day}
                          </span>
                        </span>
                      );
                    }

                    const dayEvents = events[cell.date] ?? [];
                    const hasConfirmed = dayEvents.some(
                      (e) => e.status === "confirmed",
                    );
                    const hasCandidate = dayEvents.some(
                      (e) => e.status === "candidate",
                    );
                    const holiday = getHoliday(cell.date);
                    const isSelected = cell.date === selected;
                    const isToday = cell.date === today;

                    const label =
                      formatDateLong(cell.date) +
                      (isToday ? ", 오늘" : "") +
                      (holiday ? ", 공휴일" : "") +
                      (hasConfirmed ? ", 확정된 모임 있음" : "") +
                      (hasCandidate ? ", 투표 중인 후보 있음" : "");

                    // 선택이면 코랄 원. 아니면 굵기, 색, 오늘 테두리를 따로 정해서 합치기
                    const isSunday = i === 0;
                    const weight =
                      holiday || isToday ? "font-bold" : "font-medium";
                    const color =
                      holiday || isSunday ? "text-holiday-date" : "";
                    const numberStyle = isSelected
                      ? "bg-coral font-bold"
                      : `${weight} ${color} ${isToday ? "border-[1.5px] border-plum" : ""}`;

                    return (
                      <button
                        key={cell.date}
                        type="button"
                        aria-label={label}
                        aria-pressed={isSelected}
                        onClick={() => setSelected(cell.date)}
                        className="flex h-[54px] min-w-0 flex-col items-center overflow-hidden md:h-24 md:items-stretch md:border-r md:border-b md:border-line md:px-1.5 md:pt-1.5"
                      >
                        {/* 숫자 줄. PC는 숫자 오른쪽에 공휴일 이름 */}
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span
                            className={`mt-[3px] flex size-8 shrink-0 items-center justify-center rounded-full text-[15px] md:mt-0 md:size-[26px] md:text-[13px] ${numberStyle}`}
                          >
                            {cell.day}
                          </span>
                          {holiday && (
                            <span
                              aria-hidden="true"
                              className="hidden min-w-0 truncate text-xs font-bold text-holiday-text md:block"
                            >
                              {holiday}
                            </span>
                          )}
                        </span>

                        {/* 모바일: 점 줄. 나중에 내 일정 막대는 이 아래 줄에 들어가요 */}
                        <span
                          aria-hidden="true"
                          className="mt-1 flex h-1.5 gap-[3px] md:hidden"
                        >
                          {hasConfirmed && (
                            <span className="size-1.5 rounded-full bg-plum" />
                          )}
                          {hasCandidate && (
                            <span className="size-1.5 rounded-full border-[1.5px] border-plum" />
                          )}
                        </span>

                        {/* PC: 모임 이름. 읽는 내용은 버튼의 aria-label이 이미 알려 줘요 */}
                        <span
                          aria-hidden="true"
                          className="mt-1 hidden min-w-0 flex-col gap-0.5 md:flex"
                        >
                          {dayEvents.slice(0, MAX_CELL_EVENTS).map((e) => (
                            <span
                              key={e.key}
                              className={`flex h-[18px] min-w-0 items-center gap-[5px] text-left text-xs ${
                                e.status === "confirmed"
                                  ? "font-bold"
                                  : "font-medium"
                              }`}
                            >
                              <span
                                className={`size-1.5 shrink-0 rounded-full ${
                                  e.status === "confirmed"
                                    ? "bg-plum"
                                    : "border-[1.5px] border-plum"
                                }`}
                              />
                              <span className="truncate">{e.title}</span>
                            </span>
                          ))}
                          {dayEvents.length > MAX_CELL_EVENTS && (
                            <span className="text-left text-[11px] leading-4 text-subtext">
                              +{dayEvents.length - MAX_CELL_EVENTS}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* 범례 (모바일): 이 앱만의 표시만 */}
          <Legend className="flex h-11 md:hidden" />
        </div>

        {/* 모바일: 아래로 이어서 / 768~1279px: 두 칸 / 1280px 이상: 오른쪽 패널이 대신해요 */}
        <div className="md:grid md:grid-cols-2 md:gap-7 md:px-8 md:pb-6 xl:hidden">
          <SelectedDaySection
            titleId="selected-title"
            date={selected}
            isToday={selected === today}
            holiday={selectedHoliday}
            events={selectedEvents}
            className="px-5 py-4 md:px-0"
          />
          {/* 두 목록 사이 띠 (모바일만) */}
          <div aria-hidden="true" className="h-2 bg-cream md:hidden" />
          <UpcomingSection
            titleId="upcoming-title"
            events={upcoming}
            today={today}
            className="px-5 pt-4 pb-6 md:px-0 md:py-4"
          />
        </div>
      </PageWithPanel>
    </PageContainer>
  );
}

export default CalendarPage;
