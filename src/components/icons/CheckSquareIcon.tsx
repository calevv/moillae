import { StrokeIcon, type IconProps } from "./Icon";

// 네모 안 체크
export default function CheckSquareIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M8.5 12.2l2.4 2.4 4.6-5" />
    </StrokeIcon>
  );
}
