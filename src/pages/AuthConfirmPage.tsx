import { useState } from "react";
import type { EmailOtpType } from "@supabase/supabase-js";
import { Link, Navigate, useSearchParams } from "react-router";
import { authErrorMessage, verifyEmailLink } from "@/api/auth";
import { useAuthStore } from "@/stores/useAuthStore";
import { nextFromRedirectTo, safeNext } from "@/utils/next";

type ConfirmCopy = {
  title: string;
  description: string;
  next: string; // 주소에 next가 없을 때 갈 곳
  failHint: string; // 확인에 실패했을 때 덧붙이는 안내
  retry: { to: string; label: string }; // 실패 화면의 큰 버튼
};

// 메일 링크 종류별 문구
const COPY: Partial<Record<EmailOtpType, ConfirmCopy>> = {
  recovery: {
    title: "비밀번호 재설정",
    description: "아래 버튼을 누르면 새 비밀번호를 정하는 화면으로 넘어가요.",
    next: "/reset-password",
    failHint: "재설정 메일을 다시 받아 주세요.",
    retry: { to: "/forgot-password", label: "재설정 메일 다시 받기" },
  },
  // 가입 확인. 이미 인증한 링크를 또 누르면 만료로 나와서, 로그인하면 된다고 알려 줘요
  email: {
    title: "가입 확인",
    description: "아래 버튼을 누르면 가입이 끝나고 모일래로 들어가요.",
    next: "/home",
    failHint:
      "이미 인증했다면 로그인해 주세요. 아직 인증 전이라면 로그인할 때 인증 메일을 다시 받을 수 있어요.",
    retry: { to: "/login/email", label: "로그인하기" },
  },
};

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
  // 갈 곳: 가입 메일의 redirect_to(초대 주소 등) → 주소의 next → 종류별 기본값
  if (verified && status === "signedIn" && copy) {
    const destination =
      nextFromRedirectTo(params.get("redirect_to")) ??
      safeNext(params.get("next")) ??
      copy.next;
    return <Navigate to={destination} replace />;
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
            {copy && ` ${copy.failHint}`}
          </p>
        </div>
        {copy ? (
          <>
            <Link
              to={copy.retry.to}
              className="flex h-[54px] items-center justify-center rounded-full bg-coral text-[17px] font-bold"
            >
              {copy.retry.label}
            </Link>
            {copy.retry.to !== "/login/email" && (
              <Link
                to="/login/email"
                className="-mt-2 flex min-h-11 items-center self-center px-2 text-sm font-medium text-subtext underline underline-offset-[3px]"
              >
                로그인 화면으로
              </Link>
            )}
          </>
        ) : (
          <Link
            to="/login/email"
            className="flex h-[54px] items-center justify-center rounded-full bg-coral text-[17px] font-bold"
          >
            로그인 화면으로
          </Link>
        )}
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
