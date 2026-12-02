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
      { path: "invite/:code", element: <InvitePage /> },
      { path: "install", element: <InstallPage /> },
      { path: "privacy", element: <PrivacyPage /> }, // 현재 처리방침
      { path: "privacy/:version", element: <PrivacyPage /> }, // 이전 처리방침 (예: /privacy/v1-0)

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
