import type { ReactNode } from "react";

// 하단 탭과 사이드 메뉴가 같이 쓰는 메뉴 목록
export type NavItem = {
  to: string;
  label: string;
  isActive: (path: string) => boolean; // 어떤 주소일 때 이 메뉴를 켤지
  icon: ReactNode; // <svg> 안에 들어갈 모양
};

export const NAV_ITEMS: NavItem[] = [
  {
    to: "/home",
    label: "홈",
    // 그룹·투표 화면도 홈에서 들어가는 곳이라 홈을 켜요
    isActive: (path) => path === "/home" || path.startsWith("/groups/"),
    icon: (
      <path d="M4 11l8-6.5 8 6.5v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" />
    ),
  },
  {
    to: "/calendar",
    label: "달력",
    isActive: (path) => path === "/calendar",
    icon: (
      <>
        <rect x="4" y="5.5" width="16" height="14" rx="3" />
        <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
      </>
    ),
  },
  {
    to: "/profile",
    label: "내 정보",
    isActive: (path) => path === "/profile",
    icon: (
      <>
        <circle cx="12" cy="8.5" r="3.5" />
        <path d="M5 19.5c1-3.5 4-5 7-5s6 1.5 7 5" />
      </>
    ),
  },
];
