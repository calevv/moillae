import type { ReactNode } from "react";

// 패널이 없는 PC 화면: 헤더와 본문을 최대 1000px(+ 좌우 여백 32px씩) 가운데로. 모바일은 그대로
// (14-3 교훈: flex 세로 상자 안에서 mx-auto만 쓰면 내용만큼 줄어들어서 w-full을 같이 둬요)
export default function PageContainer({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:mx-auto md:w-full md:max-w-[1064px]">
      {children}
    </div>
  );
}
