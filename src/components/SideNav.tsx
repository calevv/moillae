import { Link, useLocation } from "react-router";
import { NAV_ITEMS } from "@/layouts/navItems";
import { useMyGroups } from "@/hooks/useMyGroups";
import { getAvatarColor } from "@/utils/avatarColor";

// PC 왼쪽 메뉴: 768~1279px는 아이콘만(레일), 1280px부터 글자까지(넓은 사이드바)
export default function SideNav() {
  const { pathname } = useLocation();
  const { myGroups, pendingPolls } = useMyGroups();
  const pendingGroupIds = new Set(pendingPolls.map((p) => p.groupId));

  return (
    <aside className="sticky top-0 hidden h-screen w-[72px] shrink-0 flex-col overflow-y-auto border-r border-line px-2 py-6 md:flex xl:w-[248px] xl:px-4">
      <Link
        to="/home"
        aria-label="모일래 홈"
        className="flex h-11 items-center justify-center gap-2 xl:justify-start xl:px-2"
      >
        <svg width="32" height="26" viewBox="0 0 40 32" aria-hidden="true">
          <circle cx="14" cy="16" r="13" className="fill-coral" />
          <circle
            cx="26"
            cy="16"
            r="13"
            className="fill-plum"
            fillOpacity="0.88"
          />
        </svg>
        <span className="hidden text-xl font-extrabold tracking-tight xl:inline">
          모일래
        </span>
      </Link>

      <nav aria-label="주 메뉴" className="mt-5 flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => {
          const active = item.isActive(pathname);
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={`flex h-11 items-center justify-center gap-3 rounded-[10px] text-[15px] xl:justify-start xl:px-3 ${
                active
                  ? "bg-peach font-bold text-plum"
                  : "font-medium text-subtext"
              }`}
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
                className="shrink-0"
              >
                {item.icon}
              </svg>
              <span className="hidden xl:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {myGroups.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <h2 className="hidden px-3 text-[13px] font-bold text-subtext xl:block">
            내 그룹
          </h2>
          <ul className="mt-1 flex flex-col gap-0.5">
            {myGroups.map((group) => {
              const base = `/groups/${group.id}`;
              // 그룹 화면과 그 안의 투표 화면에서 켜기 (id가 앞부분만 같은 다른 그룹은 제외)
              const active =
                pathname === base || pathname.startsWith(`${base}/`);
              const pending = pendingGroupIds.has(group.id);
              return (
                <li key={group.id}>
                  <Link
                    to={base}
                    aria-label={
                      pending ? `${group.name}, 응답 필요` : group.name
                    }
                    aria-current={active ? "page" : undefined}
                    title={group.name}
                    className={`relative flex h-11 items-center justify-center gap-2.5 rounded-[10px] text-sm xl:justify-start xl:px-3 ${
                      active ? "bg-cream font-bold" : "font-medium"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-[13px] font-bold ${getAvatarColor(group.id)}`}
                    >
                      {group.name.slice(0, 1)}
                    </span>
                    <span className="hidden min-w-0 flex-1 truncate xl:block">
                      {group.name}
                    </span>
                    {pending && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-2 size-2 rounded-full bg-coral xl:static"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}
