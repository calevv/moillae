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
              <item.Icon size={22} />
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
