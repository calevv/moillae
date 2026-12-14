import type { ReactNode } from "react";

type PageContainerProps = {
  children: ReactNode;
  wide?: boolean; // 오른쪽 패널이 있는 화면
  // 글 위주라 본문이 좁은 화면. 헤더도 같은 폭으로 모아서 오른쪽 끝을 맞춰요
  narrow?: "settings" | "list";
};

// PC 화면 폭 상한. 헤더와 본문(+패널)을 가운데로 모아요. 모바일은 그대로
// - 기본: 본문 1000 + 좌우 여백 32씩 = 1064
// - wide: 위 1064 + 패널 340 = 1404 (1280px 이상에서 패널이 붙는 화면)
// - narrow settings: 본문 560 + 여백 = 624 (내 정보)
// - narrow list: 본문 640 + 여백 = 704 (알림)
const NARROW_WIDTH = {
  settings: "md:max-w-[624px]",
  list: "md:max-w-[704px]",
} as const;

export default function PageContainer({
  children,
  wide = false,
  narrow,
}: PageContainerProps) {
  const maxWidth = narrow
    ? NARROW_WIDTH[narrow]
    : wide
      ? "md:max-w-[1404px]"
      : "md:max-w-[1064px]";

  return (
    <div className={`flex flex-1 flex-col md:mx-auto md:w-full ${maxWidth}`}>
      {children}
    </div>
  );
}
