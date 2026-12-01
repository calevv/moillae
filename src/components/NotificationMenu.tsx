import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import NotificationList from "@/components/NotificationList";
import { useNotificationViews, useUnreadCount } from "@/hooks/useNotifications";
import { useAuthStore } from "@/stores/useAuthStore";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { toast } from "@/stores/useToastStore";

const PREVIEW_COUNT = 5; // 드롭다운에 보여 줄 최근 알림 수

// PC 헤더의 알림 종: 누르면 아래에 최근 알림이 열려요 (모바일은 NotificationBell로 페이지 이동)
export default function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const unread = useUnreadCount();
  const views = useNotificationViews();
  const status = useNotificationStore((s) => s.status);
  const markRead = useNotificationStore((s) => s.markRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const isDemo = useAuthStore((s) => s.status) === "demo";

  // 열려 있을 때만: 바깥을 누르거나 Esc를 누르면 닫기
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(e: PointerEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus(); // 닫은 뒤 초점을 종으로 돌려놓기
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function handleMarkAllRead() {
    try {
      await markAllRead();
    } catch {
      toast.error("읽음 처리를 하지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  }

  let body: ReactNode;
  if (isDemo) {
    body = <Message>둘러보기에서는 알림이 없어요.</Message>;
  } else if (status === "error") {
    body = <Message>알림을 불러오지 못했어요.</Message>;
  } else if (status !== "ready") {
    body = <Message>알림을 불러오는 중이에요.</Message>;
  } else if (views.length === 0) {
    body = <Message>아직 알림이 없어요.</Message>;
  } else {
    body = (
      <NotificationList
        views={views.slice(0, PREVIEW_COUNT)}
        onOpen={(id) => {
          void markRead(id);
          setOpen(false);
        }}
      />
    );
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={unread > 0 ? `알림, 안 읽은 알림 ${unread}개` : "알림"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="relative flex size-11 items-center justify-center"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4" />
        </svg>
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-[9px] right-[10px] box-content size-[9px] rounded-full border-2 border-white bg-coral"
          />
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="최근 알림"
          className="absolute top-full right-0 z-30 mt-2 w-[380px] overflow-hidden rounded-xl border border-line bg-white shadow-[0_4px_16px_rgba(54,23,43,0.12)]"
        >
          <div className="flex min-h-11 items-center justify-between pt-1 pr-2 pl-4">
            <span className="text-[15px] font-bold">알림</span>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => void handleMarkAllRead()}
                className="min-h-11 px-2 text-sm font-bold text-subtext"
              >
                모두 읽음
              </button>
            )}
          </div>
          <div className="max-h-[420px] overflow-y-auto px-4">{body}</div>
          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="flex h-12 items-center justify-center border-t border-line text-sm font-bold"
          >
            알림 모두 보기
          </Link>
        </div>
      )}
    </div>
  );
}

function Message({ children }: { children: ReactNode }) {
  return <p className="py-8 text-center text-sm text-subtext">{children}</p>;
}
