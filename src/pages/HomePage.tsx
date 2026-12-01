import { Link } from "react-router";
import GroupCard from "@/components/GroupCard";
import GroupRow from "@/components/GroupRow";
import HomePanel from "@/components/HomePanel";
import InstallBanner from "@/components/InstallBanner";
import NotificationBell from "@/components/NotificationBell";
import PageHeader from "@/components/PageHeader";
import PageWithPanel from "@/components/PageWithPanel";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMyGroups } from "@/hooks/useMyGroups";
import { useMemberMap, usePolls } from "@/stores/selectors";
import PageContainer from "@/components/PageContainer";

function PlusIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function HomePage() {
  const currentUserId = useCurrentUser();
  const polls = usePolls();
  const memberMap = useMemberMap();

  const { myGroups, pendingPolls } = useMyGroups();
  const firstPending = pendingPolls[0];
  const hasGroups = myGroups.length > 0;

  return (
    <PageContainer wide>
      <PageHeader
        title="내 그룹"
        actions={
          hasGroups && (
            <Link
              to="/groups/new"
              className="flex h-11 items-center gap-1.5 rounded-full bg-coral px-5 text-[15px] font-bold"
            >
              <PlusIcon size={18} />
              그룹 만들기
            </Link>
          )
        }
      />

      <PageWithPanel panel={hasGroups ? <HomePanel /> : undefined}>
        <div className="flex flex-1 flex-col gap-5 px-5 pt-5 md:px-8 md:pt-2">
          {/* 모바일 헤더: PC에서는 로고가 왼쪽 메뉴에, 종은 PC 헤더에 있어요 */}
          <div className="flex h-11 items-center justify-between md:hidden">
            <div className="flex items-center gap-2">
              <svg
                width="32"
                height="26"
                viewBox="0 0 40 32"
                aria-hidden="true"
              >
                <circle cx="14" cy="16" r="13" className="fill-coral" />
                <circle
                  cx="26"
                  cy="16"
                  r="13"
                  className="fill-plum"
                  fillOpacity="0.88"
                />
              </svg>
              <span className="text-xl font-extrabold tracking-tight">
                모일래
              </span>
            </div>
            <NotificationBell />
          </div>

          <InstallBanner />

          <h1 className="text-[30px] leading-tight font-extrabold tracking-tight md:hidden">
            내 그룹
          </h1>

          {!hasGroups ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-6 pb-10">
              <div
                className="flex size-[200px] items-center justify-center rounded-full bg-peach"
                aria-hidden="true"
              >
                <svg width="120" height="96" viewBox="0 0 40 32">
                  <circle cx="14" cy="16" r="13" className="fill-coral" />
                  <circle
                    cx="26"
                    cy="16"
                    r="13"
                    className="fill-plum"
                    fillOpacity="0.88"
                  />
                </svg>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <h2 className="text-[22px] font-extrabold tracking-tight">
                  아직 그룹이 없어요
                </h2>
                <p className="text-[15px] leading-relaxed text-subtext">
                  그룹을 만들고 친구를 초대해 보세요.
                  <br />
                  초대 링크를 받았다면 링크를 눌러
                  <br />
                  바로 참여할 수 있어요.
                </p>
              </div>
              <Link
                to="/groups/new"
                className="flex h-[54px] items-center gap-2 rounded-full bg-coral px-8 text-[17px] font-bold"
              >
                <PlusIcon />첫 그룹 만들기
              </Link>
            </div>
          ) : (
            <>
              {/* 1280px 이상에서는 오른쪽 패널의 "응답이 필요해요"가 대신해요 */}
              {firstPending && (
                <Link
                  to={`/groups/${firstPending.groupId}/polls/${firstPending.id}`}
                  className="flex min-h-11 items-center gap-3 rounded-[20px] bg-peach px-4 py-3.5 xl:hidden"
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
                    <rect x="4" y="4" width="16" height="16" rx="4" />
                    <path d="M8.5 12.2l2.4 2.4 4.6-5" />
                  </svg>
                  <span className="flex-1 text-[15px] font-bold">
                    응답이 필요한 모임이 {pendingPolls.length}개 있어요
                  </span>
                  <svg
                    width="20"
                    height="20"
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
                </Link>
              )}

              {/* 모바일: 카드 */}
              <div className="flex flex-col gap-3 md:hidden">
                {myGroups.map((group) => (
                  <GroupCard
                    key={group.id}
                    group={group}
                    members={group.memberIds
                      .map((id) => memberMap[id])
                      .filter(Boolean)}
                    polls={polls.filter((p) => p.groupId === group.id)}
                    currentUserId={currentUserId}
                  />
                ))}
              </div>

              {/* PC: 표 모양 줄 */}
              <section
                aria-labelledby="home-groups-title"
                className="hidden md:block"
              >
                <div className="flex h-8 items-baseline justify-between">
                  <h2
                    id="home-groups-title"
                    className="text-[17px] font-bold tracking-tight"
                  >
                    내 그룹
                  </h2>
                  <span className="text-[13px] text-subtext">
                    {myGroups.length}개
                  </span>
                </div>
                {/* 열 제목: 아래 줄과 같은 칸 폭·간격(gap-3)이라 글자가 줄 내용과 맞아요 */}
                <div
                  aria-hidden="true"
                  className="flex h-8 items-center gap-3 border-b border-line text-[13px] text-subtext"
                >
                  <span className="flex-1">그룹</span>
                  <span className="w-60">진행 중인 모임</span>
                  <span className="w-28" />
                </div>
                <ul>
                  {myGroups.map((group) => (
                    <li key={group.id}>
                      <GroupRow
                        group={group}
                        memberCount={
                          group.memberIds
                            .map((id) => memberMap[id])
                            .filter(Boolean).length
                        }
                        polls={polls.filter((p) => p.groupId === group.id)}
                        currentUserId={currentUserId}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </div>
      </PageWithPanel>

      {/* 모바일 하단 바. PC에서는 PC 헤더의 버튼이 대신해요 */}
      {hasGroups && (
        <div className="sticky bottom-tab-bar mt-4 border-t border-line bg-white px-5 py-3 md:hidden">
          <Link
            to="/groups/new"
            className="flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-coral text-[17px] font-bold"
          >
            <PlusIcon />
            그룹 만들기
          </Link>
        </div>
      )}
    </PageContainer>
  );
}

export default HomePage;
