import { StrokeIcon, type IconProps } from "./Icon";

// 더하기. 기본 선 굵기 2.5
export default function PlusIcon({ strokeWidth = 2.5, ...props }: IconProps) {
  return (
    <StrokeIcon strokeWidth={strokeWidth} {...props}>
      <path d="M12 5v14M5 12h14" />
    </StrokeIcon>
  );
}
