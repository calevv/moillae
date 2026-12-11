import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router";
import { useAuthStore } from "@/stores/useAuthStore";
import { useNextPath } from "@/hooks/useNextPath";
import { confirmDialog } from "@/stores/useConfirmStore";
import { toast } from "@/stores/useToastStore";

const inputStyle =
  "h-14 w-full rounded-2xl border-[1.5px] border-muted-line bg-white px-4 text-[17px] font-medium outline-none focus:border-plum";
const MAX_NAME = 20;

// 가입 마무리 화면: 구글 등으로 처음 들어와 모일래 프로필이 없는 사람에게만 보여요.
// 이름과 만 14세 이상인지 확인한 뒤 프로필을 만들면 가입이 끝나요 (이메일 가입 폼으로 온 사람은 폼에서 이미 받아서 이 화면을 건너뛰어요)
function WelcomePage() {
  const status = useAuthStore((s) => s.status);
  const next = useNextPath(); // 가려던 곳 (초대 주소 등)

  if (status === "signedIn") return <Navigate to={next ?? "/home"} replace />;
  if (status === "demo") return <Navigate to="/home" replace />;
  if (status === "signedOut") return <Navigate to="/" replace />;
  if (status === "loading") {
    return <p className="p-5 text-center text-subtext">불러오는 중이에요…</p>;
  }

  // onboarding일 때만 폼을 그려요. 폼이 이때 처음 그려져야 미리 채울 이름(suggestedName)이 들어가 있어요
  return <WelcomeForm />;
}

function WelcomeForm() {
  const suggestedName = useAuthStore((s) => s.suggestedName);
  const email = useAuthStore((s) => s.email);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const cancelOnboarding = useAuthStore((s) => s.cancelOnboarding);

  const [name, setName] = useState(suggestedName);
  const [isOver14, setIsOver14] = useState(false); // 미리 체크해 두지 않아요. 기록도 저장하지 않아요
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("이름을 입력해 주세요.");
    if (!isOver14) return setError("만 14세 이상만 가입할 수 있어요.");

    setError(null);
    setPending(true);
    try {
      await completeOnboarding(name.trim()); // 성공하면 signedIn → 위에서 가려던 곳으로 이동
    } catch (err) {
      console.error(err);
      setError("가입을 마치지 못했어요. 잠시 후 다시 시도해 주세요.");
      setPending(false);
    }
  }

  async function handleCancel() {
    const ok = await confirmDialog({
      title: "가입을 그만둘까요?",
      description:
        "방금 만들어진 계정이 삭제돼요. 나중에 언제든 다시 가입할 수 있어요.",
      confirmLabel: "그만두기",
      cancelLabel: "계속 가입하기",
      tone: "danger",
    });
    if (!ok) return;

    setPending(true);
    try {
      await cancelOnboarding(); // 성공하면 signedOut → 위에서 첫 화면으로 이동
      toast.success("가입을 그만뒀어요.");
    } catch (err) {
      console.error(err);
      toast.error("처리하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex min-h-screen max-w-[390px] flex-col gap-[22px] bg-white px-5 pt-14 pb-7 text-plum"
    >
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">
          가입을 마무리해 주세요
        </h1>
        <p className="text-[15px] leading-relaxed text-subtext">
          처음 오셨네요. 친구들에게 보일 이름과 나이만 확인하면 바로 시작할 수
          있어요.
        </p>
        {email && (
          <p className="text-sm break-all text-subtext">
            로그인한 계정: <span className="font-bold text-plum">{email}</span>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="welcome-name" className="text-sm font-bold">
          이름
        </label>
        <input
          id="welcome-name"
          type="text"
          autoComplete="nickname"
          maxLength={MAX_NAME}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-describedby="welcome-name-hint"
          className={inputStyle}
        />
        <div className="flex justify-between gap-3 text-[13px] text-subtext">
          <span id="welcome-name-hint">
            모임에서 친구들에게 보이는 이름이에요
          </span>
          <span>
            {name.length}/{MAX_NAME}
          </span>
        </div>
      </div>

      {/* 만 14세 이상 확인 (처리방침 2조). 체크 기록은 저장하지 않아요 */}
      <div className="flex flex-col gap-1">
        <label
          htmlFor="welcome-age"
          className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] font-bold"
        >
          <input
            id="welcome-age"
            type="checkbox"
            checked={isOver14}
            onChange={(e) => setIsOver14(e.target.checked)}
            aria-describedby="welcome-age-hint"
            className="size-5 shrink-0 cursor-pointer accent-plum"
          />
          <span>
            만 14세 이상입니다{" "}
            <span className="font-medium text-subtext">(필수)</span>
          </span>
        </label>
        <span id="welcome-age-hint" className="text-[13px] text-subtext">
          만 14세 미만은 가입할 수 없어요
        </span>
      </div>

      {error && (
        <p role="alert" className="text-sm font-bold text-holiday-text">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!isOver14 || pending}
        className="h-[54px] rounded-full bg-coral text-[17px] font-bold disabled:opacity-60"
      >
        가입 마치기
      </button>

      {/* 새 창으로 열어서 입력한 내용이 사라지지 않게 해요 */}
      <p className="-mt-2 text-center text-[13px] leading-relaxed text-subtext">
        가입 전에{" "}
        <Link
          to="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-plum underline underline-offset-[3px]"
        >
          개인정보 처리방침
          <span className="sr-only"> (새 창)</span>
        </Link>
        을 확인해 주세요.
      </p>

      <button
        type="button"
        onClick={() => void handleCancel()}
        disabled={pending}
        className="mt-auto min-h-11 self-center px-2 text-sm font-medium text-subtext underline underline-offset-[3px] disabled:opacity-60"
      >
        가입 그만두기
      </button>
    </form>
  );
}

export default WelcomePage;
