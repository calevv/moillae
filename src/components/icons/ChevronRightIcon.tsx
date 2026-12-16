import { StrokeIcon, type IconProps } from "./Icon";

// 오른쪽 꺾쇠 (들어가기)
export default function ChevronRightIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M9 5l7 7-7 7" />
    </StrokeIcon>
  );
}
