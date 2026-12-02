import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { authErrorMessage, updatePassword } from "@/api/auth";
import { useAuthStore } from "@/stores/useAuthStore";
import { toast } from "@/stores/useToastStore";

const inputStyle =
  "h-14 w-full rounded-2xl border-[1.5px] border-muted-line bg-white px-4 text-[17px] font-medium outline-none focus:border-plum";
const MIN_PASSWORD = 8; // 회원가입과 같은 기준

function ResetPasswordPage() {
  const status = useAuthStore((s) => s.status);
  const email = useAuthStore((s) => s.email);
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 로그인 상태를 확인하는 중
  if (status === "loading") {
    return (
      <div className="mx-auto flex min-h-screen max-w-[390px] items-center justify-center bg-white px-5 text-[15px] text-subtext">
        확인하는 중…
      </div>
    );
  }

  // 메일 링크를 거치지 않았거나 로그인이 풀린 경우
  if (status !== "signedIn") {
    return (
      <div className="mx-auto flex min-h-screen max-w-[390px] flex-col gap-[22px] bg-white px-5 pt-14 pb-7 text-plum">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">
            링크로 다시 들어와 주세요
          </h1>
          <p className="text-[15px] leading-relaxed text-subtext">
            비밀번호를 바꾸려면 재설정 메일의 링크로 들어와야 해요. 링크가
            만료됐다면 메일을 다시 받아 주세요.
          </p>
        </div>
        <Link
          to="/forgot-password"
          className="flex h-[54px] items-center justify-center rounded-full bg-coral text-[17px] font-bold"
        >
          재설정 메일 다시 받기
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < MIN_PASSWORD)
      return setError(`비밀번호는 ${MIN_PASSWORD}자 이상 입력해 주세요.`);
    if (password !== confirm)
      return setError("두 비밀번호가 같지 않아요. 다시 확인해 주세요.");

    setError(null);
    setSaving(true);
    try {
      await updatePassword(password);
      toast.success("비밀번호를 바꿨어요. 다른 기기에서는 로그아웃됐어요.");
      navigate("/home", { replace: true });
    } catch (err) {
      setSaving(false);
      setError(authErrorMessage(err));
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex min-h-screen max-w-[390px] flex-col gap-[22px] bg-white px-5 pt-14 pb-7 text-plum"
    >
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">
          새 비밀번호
        </h1>
        <p className="text-[15px] text-subtext">
          바꾸면 다른 기기에서는 로그아웃돼요.
        </p>
      </div>

      {/* 비밀번호 관리자가 어느 계정의 비밀번호인지 알 수 있게 (화면에는 안 보여요) */}
      <input
        type="email"
        name="username"
        autoComplete="username"
        value={email ?? ""}
        readOnly
        hidden
      />

      <div className="flex flex-col gap-2">
        <label htmlFor="reset-password" className="text-sm font-bold">
          새 비밀번호
        </label>
        <div className="relative">
          <input
            id="reset-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby="reset-password-hint"
            className={`${inputStyle} pr-16`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
            className="absolute top-1.5 right-1.5 h-11 min-w-11 px-3 text-sm font-bold text-subtext"
          >
            {showPassword ? "숨기기" : "보기"}
          </button>
        </div>
        <span id="reset-password-hint" className="text-[13px] text-subtext">
          {MIN_PASSWORD}자 이상 입력해 주세요
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="reset-password-confirm" className="text-sm font-bold">
          새 비밀번호 확인
        </label>
        <input
          id="reset-password-confirm"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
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
        disabled={saving}
        className="h-[54px] rounded-full bg-coral text-[17px] font-bold disabled:opacity-60"
      >
        {saving ? "저장하는 중…" : "비밀번호 바꾸기"}
      </button>
    </form>
  );
}

export default ResetPasswordPage;
