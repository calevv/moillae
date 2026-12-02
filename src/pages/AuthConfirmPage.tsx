import { useState } from "react";
import type { EmailOtpType } from "@supabase/supabase-js";
import { Link, Navigate, useSearchParams } from "react-router";
import { authErrorMessage, verifyEmailLink } from "@/api/auth";
import { useAuthStore } from "@/stores/useAuthStore";

// 메일 링크 종류별 문구. 가입 확인(email)은 가입 메일 인증을 만들 때 쓸 자리예요
const COPY: Partial<
  Record<EmailOtpType, { title: string; description: string; next: string }>
> = {
  recovery: {
    title: "비밀번호 재설정",
    description: "아래 버튼을 누르면 새 비밀번호를 정하는 화면으로 넘어가요.",
    next: "/reset-password",
  },
};

// 다른 사이트로 보내지 않게 우리 앱 안의 주소만 받아요
function safeNext(value: string | null, fallback: string) {
  return value && value.startsWith("/") && !value.startsWith("//")
    ? value
    : fallback;
}

function AuthConfirmPage() {
  const status = useAuthStore((s) => s.status);
  const [params] = useSearchParams();
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const copy = type ? COPY[type] : undefined;

  const [pending, setPending] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 확인이 끝나고, 로그인 상태가 화면에 반영된 다음에 이동해요
  // (바로 이동하면 다음 화면이 아직 로그아웃 상태로 보일 수 있어요)
  if (verified && status === "signedIn" && copy) {
    return <Navigate to={safeNext(params.get("next"), copy.next)} replace />;
  }

  async function handleConfirm() {
    if (!tokenHash || !type) return;
    setPending(true);
    setError(null);
    try {
      await verifyEmailLink(tokenHash, type);
      setVerified(true);
    } catch (err) {
      setPending(false);
      setError(authErrorMessage(err));
    }
  }

  // 주소가 잘못됐거나 확인에 실패했을 때
  if (!tokenHash || !copy || error) {
    return (
      <div className="mx-auto flex min-h-screen max-w-[390px] flex-col gap-[22px] bg-white px-5 pt-14 pb-7 text-plum">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">
            링크를 쓸 수 없어요
          </h1>
          <p role="alert" className="text-[15px] leading-relaxed text-subtext">
            {error ??
              "링크가 잘못됐거나 만료됐어요. 메일의 링크를 다시 눌러 주세요."}
          </p>
        </div>
        <Link
          to="/forgot-password"
          className="flex h-[54px] items-center justify-center rounded-full bg-coral text-[17px] font-bold"
        >
          재설정 메일 다시 받기
        </Link>
        <Link
          to="/login/email"
          className="-mt-2 flex min-h-11 items-center self-center px-2 text-sm font-medium text-subtext underline underline-offset-[3px]"
        >
          로그인 화면으로
        </Link>
      </div>
    );
  }

  // 메일 보안 검사기가 링크를 미리 열어도 써 버리지 않게, 버튼을 눌러야 확인해요
  return (
    <div className="mx-auto flex min-h-screen max-w-[390px] flex-col gap-[22px] bg-white px-5 pt-14 pb-7 text-plum">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">
          {copy.title}
        </h1>
        <p className="text-[15px] leading-relaxed text-subtext">
          {copy.description}
        </p>
      </div>
      <button
        type="button"
        onClick={() => void handleConfirm()}
        disabled={pending}
        className="h-[54px] rounded-full bg-coral text-[17px] font-bold disabled:opacity-60"
      >
        {pending ? "확인하는 중…" : "계속하기"}
      </button>
    </div>
  );
}

export default AuthConfirmPage;
