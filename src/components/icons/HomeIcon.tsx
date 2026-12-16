import { StrokeIcon, type IconProps } from "./Icon";

// 집 (하단 탭·사이드 메뉴 "홈")
export default function HomeIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M4 11l8-6.5 8 6.5v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" />
    </StrokeIcon>
  );
}
