import type { ReactNode } from "react";

type PageWithPanelProps = {
  children: ReactNode;
  panel?: ReactNode;
};

// 본문 + 오른쪽 패널(1280px 이상에서만). 그보다 좁으면 본문만
export default function PageWithPanel({ children, panel }: PageWithPanelProps) {
  return (
    <div className="flex flex-1">
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      {panel && (
        <aside className="hidden w-[340px] shrink-0 border-l border-line px-6 pt-2 xl:block">
          {panel}
        </aside>
      )}
    </div>
  );
}
