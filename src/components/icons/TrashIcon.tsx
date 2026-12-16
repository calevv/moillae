import { StrokeIcon, type IconProps } from "./Icon";

// 휴지통
export default function TrashIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M4.5 7h15M10 7V4.5h4V7M6.5 7l1 12.5h9l1-12.5M10.5 11v5M13.5 11v5" />
    </StrokeIcon>
  );
}
