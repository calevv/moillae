import { useEffect, useState } from "react";
import { getInviteUrl } from "@/utils/invite";

type CopyInviteButtonProps = {
  groupId: string;
  inviteCode?: string; // 데모 더미 그룹에는 없음
  variant?: "outline" | "dark";
  size?: "md" | "sm"; // sm: PC 패널의 주소 칸 옆 작은 버튼
};

export default function CopyInviteButton({
  groupId,
  inviteCode,
  variant = "outline",
  size = "md",
}: CopyInviteButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  // 2초 뒤 원래 글자로 돌아가기
  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(getInviteUrl(groupId, inviteCode));
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  const style =
    variant === "dark"
      ? "bg-plum text-white"
      : "border-[1.5px] border-plum bg-white text-plum";

  const sizeStyle =
    size === "sm"
      ? "h-11 shrink-0 gap-1.5 px-4 text-[15px]"
      : "h-[50px] gap-2 px-5 text-base";

  const label =
    size === "sm"
      ? status === "copied"
        ? "복사됨"
        : status === "failed"
          ? "실패"
          : "복사"
      : status === "copied"
        ? "링크를 복사했어요"
        : status === "failed"
          ? "복사에 실패했어요"
          : "초대 링크 복사";

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`flex items-center justify-center rounded-full font-bold whitespace-nowrap ${sizeStyle} ${style}`}
    >
      {size === "sm" ? (
        // 복사 아이콘 (시안)
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
          <path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5" />
        </svg>
      ) : (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </svg>
      )}
      <span aria-live="polite">
        {/* 작은 버튼은 "복사"만 보여서, 화면 낭독기에는 무엇을 복사하는지 같이 읽어 줘요 */}
        {size === "sm" && <span className="sr-only">초대 링크 </span>}
        {label}
      </span>
    </button>
  );
}
