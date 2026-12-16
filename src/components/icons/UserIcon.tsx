import { StrokeIcon, type IconProps } from "./Icon";

// 사람 ("내 정보")
export default function UserIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 19.5c1-3.5 4-5 7-5s6 1.5 7 5" />
    </StrokeIcon>
  );
}
