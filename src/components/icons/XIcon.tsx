import { StrokeIcon, type IconProps } from "./Icon";

// X (불가능 표시, 닫기). 기본 선 굵기 4
export default function XIcon({ strokeWidth = 4, ...props }: IconProps) {
  return (
    <StrokeIcon strokeWidth={strokeWidth} {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </StrokeIcon>
  );
}
