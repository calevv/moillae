import { createBrowserRouter } from "react-router";
import RequireAuth from "@/layouts/RequireAuth";
import RootLayout from "@/layouts/RootLayout";
import CalendarPage from "@/pages/CalendarPage";
import CreateGroupPage from "@/pages/CreateGroupPage";
import CreatePollPage from "@/pages/CreatePollPage";
import GroupPage from "@/pages/GroupPage";
import HomePage from "@/pages/HomePage";
import LandingPage from "@/pages/LandingPage";
import PollPage from "@/pages/PollPage";
import EmailLoginPage from "@/pages/EmailLoginPage";
import LoginPage from "@/pages/LoginPage";
import SignUpPage from "@/pages/SignUpPage";
import InvitePage from "@/pages/InvitePage";
import TabLayout from "@/layouts/TabLayout";
import ProfilePage from "@/pages/ProfilePage";
import InstallPage from "@/pages/InstallPage";
import NotificationsPage from "@/pages/NotificationsPage";
import PrivacyPage from "@/pages/PrivacyPage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import AuthConfirmPage from "@/pages/AuthConfirmPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import CheckEmailPage from "@/pages/CheckEmailPage";
import WelcomePage from "@/pages/WelcomePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      // 로그인 없이 볼 수 있는 화면
      { index: true, element: <LandingPage /> },
      { path: "login", element: <LoginPage /> },
      { path: "login/email", element: <EmailLoginPage /> },
      { path: "signup", element: <SignUpPage /> },
      { path: "signup/check-email", element: <CheckEmailPage /> }, // 가입 후 메일 인증 안내
      { path: "welcome", element: <WelcomePage /> }, // 구글 등으로 처음 온 사람: 이름과 만 14세 확인
      { path: "invite/:code", element: <InvitePage /> },
      { path: "install", element: <InstallPage /> },
      { path: "privacy", element: <PrivacyPage /> }, // 현재 처리방침
      { path: "privacy/:version", element: <PrivacyPage /> }, // 이전 처리방침 (예: /privacy/v1-0)

      // 메일 링크 확인(/auth/confirm)은 비밀번호 재설정과 가입 확인이 같이 써요
      // 비밀번호 재설정: 요청 → 메일 링크 확인 → 새 비밀번호
      // reset-password는 메일 링크로 로그인된 상태에서 쓰지만, 화면 안에서 직접 확인해요
      { path: "forgot-password", element: <ForgotPasswordPage /> },
      { path: "auth/confirm", element: <AuthConfirmPage /> },
      { path: "reset-password", element: <ResetPasswordPage /> },

      // 로그인(또는 데모)해야 볼 수 있는 화면
      {
        element: <RequireAuth />,
        children: [
          // 하단 탭이 보이는 화면
          {
            element: <TabLayout />,
            children: [
              { path: "home", element: <HomePage /> },
              { path: "calendar", element: <CalendarPage /> },
              { path: "groups/:groupId", element: <GroupPage /> },
              { path: "groups/:groupId/polls/:pollId", element: <PollPage /> },
              { path: "profile", element: <ProfilePage /> },
              { path: "notifications", element: <NotificationsPage /> },
            ],
          },
          // 하단 탭 없이 입력에 집중하는 화면
          { path: "groups/new", element: <CreateGroupPage /> },
          { path: "groups/:groupId/polls/new", element: <CreatePollPage /> },
        ],
      },
    ],
  },
]);
