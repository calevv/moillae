import { Link, useLocation } from "react-router";
import { NAV_ITEMS } from "@/layouts/navItems";

const base = "flex flex-col items-center justify-center gap-1 text-xs";

export default function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="하단 메뉴"
      className="grid h-tab-bar grid-cols-3 border-t border-line px-5"
    >
      {NAV_ITEMS.map((item) => {
        const active = item.isActive(pathname);
        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={active ? "page" : undefined}
            className={`${base} ${active ? "font-bold text-plum" : "font-medium text-subtext"}`}
          >
            <span
              className={`flex h-[30px] w-14 items-center justify-center rounded-full ${active ? "bg-peach" : ""}`}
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
                {item.icon}
              </svg>
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
