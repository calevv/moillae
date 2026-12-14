import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { authErrorMessage, resendSignUpEmail } from "@/api/auth";
import { useAuthStore } from "@/stores/useAuthStore";
import { safeNext, withNext } from "@/utils/next";

// 다시 보내기 사이 간격(초). Supabase도 같은 주소로 너무 자주 보내면 막아요
const RESEND_COOLDOWN = 60;

// 가입 화면, 이메일 로그인 화면(인증 전 계정)에서 넘겨주는 값
type CheckEmailState = {
  email?: string;
  next?: string | null;
  justSent?: boolean; // 방금 가입해서 메일이 막 나갔으면 true
} | null;

function CheckEmailPage() {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();
  const state = location.state as CheckEmailState;
  const email = state?.email ?? null;
  const next = safeNext(state?.next ?? null);

  const [cooldown, setCooldown] = useState(
    state?.justSent ? RESEND_COOLDOWN : 0,
  );
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 1초마다 남은 시간을 줄여요
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  // 다른 탭에서 인증을 끝내면 이 탭도 로그인 상태가 돼요 → 바로 이동
  if (status === "signedIn") return <Navigate to={next ?? "/home"} replace />;

  async function handleResend() {
    if (!email || cooldown > 0) return;
    setSending(true);
    setNotice(null);
    setError(null);
    try {
      await resendSignUpEmail(email, next ?? "/home");
      setNotice("인증 메일을 다시 보냈어요.");
      setCooldown(RESEND_COOLDOWN);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[390px] flex-col gap-[22px] bg-white px-5 pt-14 pb-7 text-plum">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">
          메일을 확인해 주세요
        </h1>
        <p className="text-[15px] leading-relaxed text-subtext">
          {email ? (
            <>
              <span className="font-bold break-all text-plum">{email}</span>
              (으)로 보낸 인증 메일의 링크를 누르면 가입이 끝나요.
            </>
          ) : (
            "가입할 때 받은 모일래 인증 메일의 링크를 누르면 가입이 끝나요."
          )}
        </p>
      </div>

      <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-subtext">
        <li>메일이 안 보이면 스팸함도 확인해 주세요.</li>
        <li>
          다른 기기나 메일 앱에서 링크를 열었다면, 인증을 마친 뒤 이 화면에서
          로그인해 주세요.
        </li>
      </ul>

      {notice && (
        <p role="status" className="text-sm font-bold text-plum">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm font-bold text-holiday-text">
          {error}
        </p>
      )}

      {/* 이메일을 모르면(주소를 직접 열었을 때) 다시 보낼 수 없어서 로그인으로 안내해요 */}
      {email ? (
        <button
          type="button"
          onClick={() => void handleResend()}
          disabled={sending || cooldown > 0}
          className="h-[54px] rounded-full bg-coral text-[17px] font-bold disabled:opacity-60"
        >
          {sending
            ? "보내는 중…"
            : cooldown > 0
              ? `${cooldown}초 뒤에 다시 보낼 수 있어요`
              : "인증 메일 다시 보내기"}
        </button>
      ) : (
        <Link
          to={withNext("/login/email", next)}
          className="flex h-[54px] items-center justify-center rounded-full bg-coral text-[17px] font-bold"
        >
          로그인 화면으로
        </Link>
      )}

      {/* 다른 기기·메일 앱에서 인증하면 이 창은 알 수 없어서, 로그인으로 이어 줘요.
          이메일을 미리 채우고 next(초대 주소 등)도 그대로 넘겨요 */}
      {email && (
        <Link
          to={withNext("/login/email", next)}
          state={{ email }}
          className="-mt-2 flex h-[54px] items-center justify-center rounded-full border-[1.5px] border-plum text-[17px] font-bold"
        >
          인증을 마쳤다면 로그인하기
        </Link>
      )}

      <div className="-mt-2 flex flex-col items-center">
        <Link
          to={withNext("/signup", next)}
          className="flex min-h-11 items-center px-2 text-sm font-medium text-subtext underline underline-offset-[3px]"
        >
          이메일을 잘못 입력했다면 다시 가입하기
        </Link>
      </div>
    </div>
  );
}

export default CheckEmailPage;
