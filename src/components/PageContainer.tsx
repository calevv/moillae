import type { ReactNode } from "react";

type PageContainerProps = {
  children: ReactNode;
  wide?: boolean; // 오른쪽 패널이 있는 화면
};

// PC 화면 폭 상한. 헤더와 본문(+패널)을 가운데로 모아요. 모바일은 그대로
// - 기본: 본문 1000 + 좌우 여백 32씩 = 1064
// - wide: 위 1064 + 패널 340 = 1404 (1280px 이상에서 패널이 붙는 화면)
export default function PageContainer({
  children,
  wide = false,
}: PageContainerProps) {
  return (
    <div
      className={`flex flex-1 flex-col md:mx-auto md:w-full ${
        wide ? "md:max-w-[1404px]" : "md:max-w-[1064px]"
      }`}
    >
      {children}
    </div>
  );
}
