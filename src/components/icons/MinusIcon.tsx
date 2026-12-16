import { StrokeIcon, type IconProps } from "./Icon";

// 가로줄 (미응답 표시). 기본 선 굵기 4
export default function MinusIcon({ strokeWidth = 4, ...props }: IconProps) {
  return (
    <StrokeIcon strokeWidth={strokeWidth} {...props}>
      <path d="M5 12h14" />
    </StrokeIcon>
  );
}
