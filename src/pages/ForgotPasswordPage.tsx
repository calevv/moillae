import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { authErrorMessage, sendPasswordResetEmail } from "@/api/auth";
import { useAuthStore } from "@/stores/useAuthStore";

const inputStyle =
  "h-14 w-full rounded-2xl border-[1.5px] border-muted-line bg-white px-4 text-[17px] font-medium outline-none focus:border-plum";

function ForgotPasswordPage() {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();
  // 이메일 로그인 화면에서 입력한 이메일을 받아 미리 채워요
  const initialEmail =
    (location.state as { email?: string } | null)?.email ?? "";

  const [email, setEmail] = useState(initialEmail);
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (status === "signedIn") return <Navigate to="/home" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return setError("이메일을 입력해 주세요.");

    setError(null);
    setSending(true);
    try {
      await sendPasswordResetEmail(trimmed);
      setSentTo(trimmed); // 가입 여부와 상관없이 같은 안내를 보여 줘요
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[390px] flex-col gap-[22px] bg-white px-5 pt-3 pb-7 text-plum">
      <Link
        to="/login/email"
        aria-label="뒤로 가기"
        className="-ml-2.5 flex size-11 items-center justify-center"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </Link>

      {sentTo ? (
        /* 보낸 뒤 */
        <>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">
              메일을 확인해 주세요
            </h1>
            <p className="text-[15px] leading-relaxed text-subtext">
              <span className="font-bold break-all text-plum">{sentTo}</span>
              (으)로 가입된 계정이 있으면 비밀번호 재설정 링크를 보냈어요.
              링크는 1시간 동안 쓸 수 있어요.
            </p>
          </div>

          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-subtext">
            <li>메일이 안 보이면 스팸함도 확인해 주세요.</li>
            <li>
              구글로 가입했다면 비밀번호 없이 로그인 화면에서 구글로 로그인할
              수 있어요.
            </li>
          </ul>

          <Link
            to="/login/email"
            className="flex h-[54px] items-center justify-center rounded-full bg-coral text-[17px] font-bold"
          >
            로그인 화면으로
          </Link>
          <button
            type="button"
            onClick={() => setSentTo(null)}
            className="-mt-2 min-h-11 self-center px-2 text-sm font-medium text-subtext underline underline-offset-[3px]"
          >
            다른 이메일로 다시 보내기
          </button>
        </>
      ) : (
        /* 이메일 입력 */
        <form onSubmit={handleSubmit} className="flex flex-col gap-[22px]">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">
              비밀번호 재설정
            </h1>
            <p className="text-[15px] text-subtext">
              가입한 이메일로 재설정 링크를 보내 드려요.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="forgot-email" className="text-sm font-bold">
              이메일
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputStyle}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-bold text-holiday-text">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={sending}
            className="h-[54px] rounded-full bg-coral text-[17px] font-bold disabled:opacity-60"
          >
            {sending ? "보내는 중…" : "재설정 메일 보내기"}
          </button>
        </form>
      )}
    </div>
  );
}

export default ForgotPasswordPage;
