type SwitchProps = {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string; // 화면 읽기 프로그램이 읽는 이름
  disabled?: boolean;
  busy?: boolean; // 처리 중이면 눌리지 않고, 화면 읽기 프로그램에 "처리 중"으로 알려요
};

// 켜짐/꺼짐 스위치. 트랙(둥근 막대) 안의 동그라미가 옆으로 움직여요.
// 트랙 48px, 동그라미 20px, 양쪽 여백 4px → 켜지면 48 - 20 - 4 = 24px 이동
export default function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  busy = false,
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-plum" : "bg-muted-line"
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block size-5 rounded-full bg-white shadow transition-transform duration-200 motion-reduce:transition-none ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}
