import { useEffect, useMemo } from "react";
import { useAppStore } from "@/stores/useAppStore";
import { useNotificationStore } from "@/stores/useNotificationStore";
import {
  toNotificationView,
  type NotificationView,
} from "@/utils/notification";

// 알림 + 그룹·투표를 합쳐 화면에 보여 줄 목록을 만들어요
export function useNotificationViews(): NotificationView[] {
  const items = useNotificationStore((s) => s.items);
  const groups = useAppStore((s) => s.groups);
  const polls = useAppStore((s) => s.polls);

  return useMemo(
    () =>
      items
        .map((n) => toNotificationView(n, groups, polls))
        .filter((v): v is NotificationView => v !== null),
    [items, groups, polls],
  );
}

// 투표 화면을 보고 있으면 그 투표의 안 읽은 알림을 읽음으로 (푸시를 눌러 들어온 경우 포함).
// 알림이 늦게 불러와지거나 보는 중에 새 알림이 와도 다시 처리되게, 안 읽은 id 목록이 바뀔 때마다 실행해요
export function useMarkPollNotificationsRead(pollId: string | undefined) {
  const unreadKey = useNotificationStore((s) =>
    pollId
      ? s.items
          .filter((n) => n.pollId === pollId && !n.readAt)
          .map((n) => n.id)
          .join(",")
      : "",
  );

  useEffect(() => {
    if (!pollId || !unreadKey) return;
    void useNotificationStore.getState().markReadByPoll(pollId);
  }, [pollId, unreadKey]);
}

// 숨겨진 알림은 세지 않도록, 보이는 목록 기준으로 세요
export function useUnreadCount(): number {
  const views = useNotificationViews();
  return views.filter((v) => !v.readAt).length;
}
