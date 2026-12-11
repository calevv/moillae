import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import ConfirmDialog from "@/components/ConfirmDialog";
import Toaster from "@/components/Toaster";
import { useAppStore } from "@/stores/useAppStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { usePushSync } from "@/hooks/usePushSync";
import { useNotificationSync } from "@/hooks/useNotificationSync";
import { withNext } from "@/utils/next";

// 가입 마무리 전에도 열 수 있는 화면
function isOpenDuringOnboarding(pathname: string) {
  return (
    pathname === "/welcome" ||
    pathname === "/privacy" ||
    pathname.startsWith("/privacy/")
  );
}

function RootLayout() {
  const status = useAuthStore((s) => s.status);
  const userId = useAuthStore((s) => s.userId);
  const location = useLocation();

  useEffect(() => useAuthStore.getState().startAuthListener(), []);

  // 로그인 상태가 바뀌면 그에 맞는 데이터로 갈아 끼워요
  useEffect(() => {
    const app = useAppStore.getState();
    if (status === "signedIn") void app.loadFromServer();
    else if (status === "demo") app.loadDemo();
    else if (status === "signedOut" || status === "onboarding")
      app.resetData();
  }, [status, userId]);

  // 로그인한 동안 DB 변경을 구독해서 친구의 투표 등을 바로 반영
  useRealtimeSync(); // 로그인하면 이 기기의 알림을 지금 계정으로 다시 연결
  usePushSync();
  useNotificationSync();

  // 처음 온 사람(프로필 없음)은 어느 화면으로 들어와도 가입 마무리 화면부터.
  // 가려던 곳(초대 주소 등)은 ?next=로 들고 가요
  if (status === "onboarding" && !isOpenDuringOnboarding(location.pathname)) {
    return (
      <Navigate
        to={withNext("/welcome", location.pathname + location.search)}
        replace
      />
    );
  }

  return (
    <>
      <Outlet />
      <ConfirmDialog />
      <Toaster />
    </>
  );
}

export default RootLayout;
