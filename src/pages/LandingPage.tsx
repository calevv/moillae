import RotatingCards from "@/components/RotatingCards";
import { Link } from "react-router";

function LandingPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-[390px] flex-col gap-7 bg-white px-6 pt-14 pb-10 text-plum">
      <div className="flex items-center gap-2.5">
        <svg width="40" height="32" viewBox="0 0 40 32" aria-hidden="true">
          <circle cx="14" cy="16" r="13" className="fill-coral" />
          <circle
            cx="26"
            cy="16"
            r="13"
            className="fill-plum"
            fillOpacity="0.88"
          />
        </svg>
        <span className="text-2xl font-extrabold tracking-tight">모일래</span>
      </div>

      <RotatingCards />

      <div className="flex flex-col gap-2.5">
        <h1 className="text-[32px] leading-snug font-extrabold tracking-tight">
          모이는 날,
          <br />
          투표로 쉽게 정해요
        </h1>
        <p className="text-base leading-relaxed text-subtext">
          후보 시간만 올리면 친구들이
          <br />
          가능한 시간에 투표해요.
        </p>
      </div>

      <Link
        to="/login"
        className="mt-auto flex h-14 items-center justify-center rounded-full bg-coral text-[17px] font-bold"
      >
        시작하기
      </Link>

      {/* 푸터: 로그인하지 않아도 첫 화면에서 처리방침을 찾을 수 있게 */}
      <footer className="-mt-4 -mb-3 flex justify-center">
        <Link
          to="/privacy"
          className="flex min-h-11 items-center px-4 text-[13px] text-subtext underline underline-offset-[3px]"
        >
          개인정보 처리방침
        </Link>
      </footer>
    </div>
  );
}

export default LandingPage;
