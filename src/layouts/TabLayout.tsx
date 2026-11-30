import { Outlet, useLocation } from "react-router";
import BottomNav from "@/components/BottomNav";
import SideNav from "@/components/SideNav";

// 임시: PC 화면을 다 만든 페이지만 720px 제한을 풀어요.
// 페이지 PR마다 하나씩 추가하고, 8번 PR에서 이 목록과 제한을 함께 지워요
const PC_READY: ((path: string) => boolean)[] = [
  (path) => path === "/home",
  // 그룹 상세 /groups/그룹id (투표 화면 /groups/id/polls/...는 아직)
  (path) => /^\/groups\/[^/]+$/.test(path),
  (path) => path === "/calendar",
  // 투표 화면 /groups/그룹id/polls/투표id
  (path) => /^\/groups\/[^/]+\/polls\/[^/]+$/.test(path),
];

// 탭이 있는 화면들의 공통 틀
// 모바일: 위 화면 + 아래 하단 탭 / md 이상: 왼쪽 메뉴 + 화면
function TabLayout() {
  const { pathname } = useLocation();
  const pcReady = PC_READY.some((match) => match(pathname));

  return (
    <div className="mx-auto flex min-h-screen max-w-[390px] flex-col bg-white text-plum md:max-w-none md:flex-row">
      <SideNav />
      <div
        className={`flex min-w-0 flex-1 flex-col ${pcReady ? "" : "md:max-w-[720px]"}`}
      >
        <Outlet />
      </div>
      <div className="sticky bottom-0 z-10 bg-white md:hidden">
        <BottomNav />
      </div>
    </div>
  );
}

export default TabLayout;
