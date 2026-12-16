import { StrokeIcon, type IconProps } from "./Icon";

// 왼쪽 꺾쇠 (뒤로 가기)
export default function ChevronLeftIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M15 5l-7 7 7 7" />
    </StrokeIcon>
  );
}
