import { Outlet } from "react-router";
import BottomNav from "@/components/BottomNav";
import SideNav from "@/components/SideNav";

// 탭이 있는 화면들의 공통 틀
// 모바일: 위 화면 + 아래 하단 탭 / md 이상: 왼쪽 메뉴 + 화면
function TabLayout() {
  return (
    <div className="mx-auto flex min-h-screen max-w-[390px] flex-col bg-white text-plum md:max-w-none md:flex-row">
      <SideNav />
      {/* md:max-w-[720px]는 임시: 페이지별 PC 화면(3~5번 PR)을 만들면서 지워요 */}
      <div className="flex min-w-0 flex-1 flex-col md:max-w-[720px]">
        <Outlet />
      </div>
      <div className="sticky bottom-0 z-10 bg-white md:hidden">
        <BottomNav />
      </div>
    </div>
  );
}

export default TabLayout;
