import { FillIcon, type IconProps } from "./Icon";

// 가로 점 세 개 (더보기 메뉴)
export default function MoreIcon(props: Omit<IconProps, "strokeWidth">) {
  return (
    <FillIcon {...props}>
      <circle cx="5.5" cy="12" r="1.7" />
      <circle cx="12" cy="12" r="1.7" />
      <circle cx="18.5" cy="12" r="1.7" />
    </FillIcon>
  );
}
