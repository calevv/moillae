import { StrokeIcon, type IconProps } from "./Icon";

// 경고 삼각형
export default function AlertIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 3.5l9.5 16.5h-19z" />
      <path d="M12 10v4.5M12 17.2v.01" />
    </StrokeIcon>
  );
}
