import { StrokeIcon, type IconProps } from "./Icon";

// 체크. 기본 선 굵기 3.5
export default function CheckIcon({ strokeWidth = 3.5, ...props }: IconProps) {
  return (
    <StrokeIcon strokeWidth={strokeWidth} {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </StrokeIcon>
  );
}
