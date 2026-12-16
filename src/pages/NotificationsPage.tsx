import type { ReactNode } from "react";
import { Link } from "react-router";
import NotificationList from "@/components/NotificationList";
import { useNotificationViews } from "@/hooks/useNotifications";
import { useAuthStore } from "@/stores/useAuthStore";
import { confirmDialog } from "@/stores/useConfirmStore";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { toast } from "@/stores/useToastStore";
import PageContainer from "@/components/PageContainer";
import PageHeader from "@/components/PageHeader";
import ChevronLeftIcon from "@/components/icons/ChevronLeftIcon";

function NotificationsPage() {
  const authStatus = useAuthStore((s) => s.status);
  const status = useNotificationStore((s) => s.status);
  const load = useNotificationStore((s) => s.load);
  const markRead = useNotificationStore((s) => s.markRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const deleteRead = useNotificationStore((s) => s.deleteRead);
  const views = useNotificationViews();
  const unreadCount = views.filter((v) => !v.readAt).length;
  const readCount = views.length - unreadCount;

  async function handleMarkAllRead() {
    try {
      await markAllRead();
    } catch {
      toast.error("읽음 처리를 하지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  }

  async function handleDeleteRead() {
    const ok = await confirmDialog({
      title: "읽은 알림을 모두 지울까요?",
      description: "지운 알림은 되돌릴 수 없어요.",
      confirmLabel: "지우기",
      cancelLabel: "취소",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await deleteRead();
      toast.success("읽은 알림을 지웠어요.");
    } catch {
      toast.error("알림을 지우지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  }

  let body: ReactNode;
  if (authStatus === "demo") {
    body = (
      <Message>
        둘러보기에서는 알림이 없어요.
        <br />
        로그인하면 새 투표와 확정 소식이 여기에 모여요.
      </Message>
    );
  } else if (status === "error") {
    body = (
      <div className="flex flex-col items-center gap-3 py-12">
        <p className="text-[15px] text-subtext">알림을 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={() => void load()}
          className="h-11 rounded-full border-[1.5px] border-plum px-5 text-sm font-bold"
        >
          다시 시도
        </button>
      </div>
    );
  } else if (status !== "ready") {
    body = <Message>알림을 불러오는 중이에요.</Message>;
  } else if (views.length === 0) {
    body = (
      <Message>
        아직 알림이 없어요.
        <br />새 투표나 시간 확정이 생기면 여기에 모여요.
      </Message>
    );
  } else {
    body = (
      <NotificationList views={views} onOpen={(id) => void markRead(id)} />
    );
  }

  // "모두 읽음", "읽은 알림 지우기": 모바일은 제목 옆, PC는 헤더 오른쪽. 같은 버튼을 두 곳에 그려요
  const actions = (unreadCount > 0 || readCount > 0) && (
    <div className="flex items-center">
      {unreadCount > 0 && (
        <button
          type="button"
          onClick={() => void handleMarkAllRead()}
          className="min-h-11 px-2 text-sm font-bold text-subtext"
        >
          모두 읽음
        </button>
      )}
      {readCount > 0 && (
        <button
          type="button"
          onClick={() => void handleDeleteRead()}
          className="min-h-11 px-2 text-sm font-bold text-subtext"
        >
          읽은 알림 지우기
        </button>
      )}
    </div>
  );

  return (
    <PageContainer narrow="list">
      <PageHeader
        title="알림"
        meta={unreadCount > 0 ? `안 읽은 알림 ${unreadCount}개` : undefined}
        actions={actions}
      />

      {/* PC: 글 목록이라 본문은 640px(+좌우 여백)까지만. 폭은 PageContainer narrow가 정해요 */}
      <div className="flex flex-1 flex-col px-5 pt-5 pb-10 md:w-full md:px-8 md:pt-2">
        {/* 모바일 상단. PC에서는 PC 헤더가 대신해요 */}
        <Link
          to="/home"
          aria-label="홈으로"
          className="-ml-2.5 flex size-11 items-center justify-center md:hidden"
        >
          <ChevronLeftIcon />
        </Link>

        <div className="mt-2 flex items-center justify-between gap-3 md:hidden">
          <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">
            알림
          </h1>
          {actions}
        </div>
        {unreadCount > 0 && (
          <p className="mt-1 text-sm text-subtext md:hidden">
            안 읽은 알림 {unreadCount}개
          </p>
        )}

        <div className="mt-4 md:mt-0">{body}</div>
      </div>
    </PageContainer>
  );
}

function Message({ children }: { children: ReactNode }) {
  return (
    <p className="py-12 text-center text-[15px] leading-relaxed text-subtext">
      {children}
    </p>
  );
}

export default NotificationsPage;
