import { useEffect, useState } from "react";
import { Link } from "react-router";
import { savePushSubscription } from "@/api/push";
import Switch from "@/components/Switch";
import { toast } from "@/stores/useToastStore";
import {
  disablePush,
  enablePush,
  getCurrentSubscription,
  getPushSupport,
} from "@/utils/push";

type State =
  | "checking"
  | "on"
  | "off"
  | "denied"
  | "needs-install"
  | "unsupported";

const row =
  "flex min-h-14 items-center justify-between gap-3 border-b border-line py-2";
// "설치 방법" 링크에만 써요. 켜고 끄기는 스위치
const pillButton =
  "h-11 shrink-0 rounded-full border-[1.5px] border-plum px-[18px] text-sm font-bold disabled:opacity-60";

export default function PushSetting() {
  const [state, setState] = useState<State>("checking");
  const [busy, setBusy] = useState(false);

  // 처음에 이 기기의 상태 확인.
  // 폰에 구독이 있으면 DB에도 다시 저장해서 맞춰요 (폰에는 있는데 DB 줄이 없으면 알림이 안 와요).
  // 저장까지 성공해야 켜짐, 실패하면 꺼짐으로 보여서 다시 켤 수 있게 해요
  useEffect(() => {
    let ignore = false;

    (async () => {
      const support = getPushSupport();
      if (support !== "supported") {
        if (!ignore) setState(support);
        return;
      }
      if (Notification.permission === "denied") {
        if (!ignore) setState("denied");
        return;
      }
      const subscription = await getCurrentSubscription();
      if (ignore) return;
      if (!subscription || Notification.permission !== "granted") {
        setState("off");
        return;
      }
      try {
        await savePushSubscription(subscription);
        if (!ignore) setState("on");
      } catch (e) {
        console.error("알림 구독 다시 저장 실패", e);
        if (!ignore) setState("off");
      }
    })();

    return () => {
      ignore = true;
    };
  }, []);

  const turnOn = async () => {
    setBusy(true);
    try {
      const permission = await enablePush();
      if (permission === "granted") {
        setState("on");
        toast.success("알림을 켰어요.");
      } else if (permission === "denied") {
        setState("denied");
      }
      // "default"(창을 그냥 닫음)면 그대로 꺼진 상태
    } catch (e) {
      console.error(e);
      // 개발 서버(npm run dev)에는 서비스 워커가 없어서 알림을 켤 수 없어요
      if (
        import.meta.env.DEV &&
        e instanceof Error &&
        e.message === "no_service_worker"
      ) {
        toast.error(
          "개발 서버에서는 알림을 켤 수 없어요. npm run build 후 npm run preview에서 확인해 주세요.",
        );
        return;
      }
      toast.error("알림을 켜지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  };

  const turnOff = async () => {
    setBusy(true);
    try {
      await disablePush();
      setState("off");
      toast.success("알림을 껐어요.");
    } catch (e) {
      console.error(e);
      toast.error("알림을 끄지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={row}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-base font-medium">알림</span>
        {state === "needs-install" && (
          <span className="text-[13px] text-subtext">
            홈 화면에 추가하면 받을 수 있어요.
          </span>
        )}
        {state === "denied" && (
          <span className="text-[13px] text-subtext">
            알림이 차단돼 있어요. 브라우저 설정에서 허용해 주세요.
          </span>
        )}
        {state === "unsupported" && (
          <span className="text-[13px] text-subtext">
            이 브라우저에서는 받을 수 없어요.
          </span>
        )}
        {state === "on" && (
          <span className="text-[13px] text-subtext">
            새 투표, 확정 소식을 받아요.
          </span>
        )}
      </div>

      {(state === "on" || state === "off") && (
        // 누르자마자 켜짐으로 바꾸지 않고, 끝난 결과(권한 허용·저장 성공)로 정해요
        <Switch
          checked={state === "on"}
          onChange={(next) => (next ? turnOn() : turnOff())}
          label="알림 받기"
          busy={busy}
        />
      )}
      {(state === "denied" || state === "unsupported") && (
        // 지금은 켤 수 없다는 걸 꺼진 스위치로 보여 줘요. 이유는 왼쪽 안내 글
        <Switch
          checked={false}
          onChange={() => {}}
          label="알림 받기"
          disabled
        />
      )}
      {state === "needs-install" && (
        <Link to="/install" className={`${pillButton} flex items-center`}>
          설치 방법
        </Link>
      )}
    </div>
  );
}
