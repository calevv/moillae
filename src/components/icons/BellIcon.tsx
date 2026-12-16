import { StrokeIcon, type IconProps } from "./Icon";

// 종 (알림)
export default function BellIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4" />
    </StrokeIcon>
  );
}
