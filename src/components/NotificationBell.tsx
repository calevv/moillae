import { Link } from "react-router";
import { useUnreadCount } from "@/hooks/useNotifications";
import BellIcon from "@/components/icons/BellIcon";

function NotificationBell() {
  const unread = useUnreadCount();

  return (
    <Link
      to="/notifications"
      aria-label={unread > 0 ? `알림, 안 읽은 알림 ${unread}개` : "알림"}
      className="relative -mr-2.5 flex size-11 items-center justify-center"
    >
      <BellIcon size={22} />
      {unread > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-[9px] right-[10px] box-content size-[9px] rounded-full border-2 border-white bg-coral"
        />
      )}
    </Link>
  );
}

export default NotificationBell;
