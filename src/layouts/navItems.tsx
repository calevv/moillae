import type { ComponentType } from "react";
import CalendarIcon from "@/components/icons/CalendarIcon";
import HomeIcon from "@/components/icons/HomeIcon";
import type { IconProps } from "@/components/icons/Icon";
import UserIcon from "@/components/icons/UserIcon";

// 하단 탭과 사이드 메뉴가 같이 쓰는 메뉴 목록
export type NavItem = {
  to: string;
  label: string;
  isActive: (path: string) => boolean; // 어떤 주소일 때 이 메뉴를 켤지
  Icon: ComponentType<IconProps>; // 메뉴 아이콘 (크기·위치는 메뉴 쪽에서 정해요)
};

export const NAV_ITEMS: NavItem[] = [
  {
    to: "/home",
    label: "홈",
    // 그룹·투표 화면도 홈에서 들어가는 곳이라 홈을 켜요
    isActive: (path) => path === "/home" || path.startsWith("/groups/"),
    Icon: HomeIcon,
  },
  {
    to: "/calendar",
    label: "달력",
    isActive: (path) => path === "/calendar",
    Icon: CalendarIcon,
  },
  {
    to: "/profile",
    label: "내 정보",
    isActive: (path) => path === "/profile",
    Icon: UserIcon,
  },
];
