import type { ReactNode } from "react";

// 아이콘 공통 속성. 크기는 size(px), 색은 부모의 글자색(text-*)을 따라가요
export type IconProps = {
  size?: number;
  className?: string;
  strokeWidth?: number;
};

type BaseProps = IconProps & { children: ReactNode };

// 선으로 그린 아이콘의 틀: 24×24 칸, 선 색은 글자색(currentColor).
// 꾸밈용이라 화면 읽기 프로그램은 건너뛰어요. 아이콘만 있는 버튼은 버튼에 aria-label을 넣어요
export function StrokeIcon({
  size = 24,
  className,
  strokeWidth = 2,
  children,
}: BaseProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

// 면을 채운 아이콘의 틀 (별, 더보기 점)
export function FillIcon({
  size = 24,
  className,
  children,
}: Omit<BaseProps, "strokeWidth">) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}
