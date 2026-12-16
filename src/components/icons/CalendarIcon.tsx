import { StrokeIcon, type IconProps } from "./Icon";

// 달력
export default function CalendarIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="4" y="5.5" width="16" height="14" rx="3" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </StrokeIcon>
  );
}
