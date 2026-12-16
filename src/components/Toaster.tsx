import AlertIcon from "@/components/icons/AlertIcon";
import CheckIcon from "@/components/icons/CheckIcon";
import { useToastStore } from "@/stores/useToastStore";

export default function Toaster() {
  const toasts = useToastStore((s) => s.toasts);

  return (
    <div
      aria-label="알림"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--spacing-tab-bar)_+_16px)] z-50 mx-auto flex max-w-[390px] flex-col gap-2 px-4"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.kind === "error" ? "alert" : "status"}
          className="toast-item flex min-h-12 items-center gap-2.5 rounded-xl bg-plum px-4 py-3 text-white shadow-[0_4px_16px_rgba(54,23,43,0.2)]"
        >
          {t.kind === "error" ? (
            <AlertIcon size={20} strokeWidth={2.2} className="shrink-0" />
          ) : (
            <CheckIcon size={20} strokeWidth={2.2} className="shrink-0" />
          )}
          <span className="text-sm leading-normal font-medium">
            {t.message}
          </span>
        </div>
      ))}
    </div>
  );
}
