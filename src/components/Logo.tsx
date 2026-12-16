type LogoProps = {
  width?: number;
  height?: number;
};

// 모일래 로고: 코랄 원과 자두색 원이 겹친 모양.
// 색이 정해져 있어서(글자색을 따라가지 않음) 아이콘과 따로 둬요
export default function Logo({ width = 40, height = 32 }: LogoProps) {
  return (
    <svg width={width} height={height} viewBox="0 0 40 32" aria-hidden="true">
      <circle cx="14" cy="16" r="13" className="fill-coral" />
      <circle cx="26" cy="16" r="13" className="fill-plum" fillOpacity="0.88" />
    </svg>
  );
}
