import type { ReactNode } from "react";
import NotificationMenu from "@/components/NotificationMenu";

type PageHeaderProps = {
  title: ReactNode;
  breadcrumb?: ReactNode; // "내 그룹 /" 같은 경로 표시
  meta?: ReactNode; // 제목 옆 작은 글자 ("멤버 6명")
  actions?: ReactNode; // 오른쪽 버튼들 (알림 종 앞)
  titleAside?: ReactNode; // 제목 바로 옆에 붙는 버튼 (달력의 이전/다음 달)
};

// PC(md 이상)에서만 보이는 페이지 머리. 모바일은 각 페이지의 원래 헤더를 그대로 써요
export default function PageHeader({
  title,
  titleAside,
  breadcrumb,
  meta,
  actions,
}: PageHeaderProps) {
  return (
    <header className="hidden min-h-[88px] shrink-0 items-end justify-between gap-4 px-8 pt-4 pb-2 md:flex">
      <div className="min-w-0">
        {breadcrumb && (
          <div className="mb-0.5 text-[13px] text-subtext">{breadcrumb}</div>
        )}
        <div className="flex min-w-0 items-baseline gap-3">
          {/* 제목 + 옆 버튼은 가운데 맞춤. 바깥 줄은 meta와 글자 바닥선 맞춤 */}
          <div className="flex min-w-0 items-center">
            <h1 className="truncate text-[28px] leading-tight font-extrabold tracking-tight">
              {title}
            </h1>
            {titleAside && (
              <div className="-ml-1 flex shrink-0">{titleAside}</div>
            )}
          </div>
          {meta && (
            <span className="shrink-0 text-sm text-subtext">{meta}</span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {actions}
        <NotificationMenu />
      </div>
    </header>
  );
}
