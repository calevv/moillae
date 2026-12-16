import type { VoteResponse } from "@/types/poll";
import CheckIcon from "@/components/icons/CheckIcon";
import MinusIcon from "@/components/icons/MinusIcon";
import XIcon from "@/components/icons/XIcon";

export default function ResponseStatus({ status }: { status: VoteResponse }) {
  const circle =
    "inline-flex size-[22px] items-center justify-center rounded-full";

  if (status === "yes") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-bold">
        <span className={`${circle} bg-coral`}>
          <CheckIcon size={12} className="text-plum" />
        </span>
        가능
      </span>
    );
  }
  if (status === "no") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-bold">
        <span className={`${circle} bg-plum`}>
          <XIcon size={10} className="text-white" />
        </span>
        불가능
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-faint">
      <span
        className={`${circle} border-2 border-dashed border-faint bg-white`}
      >
        <MinusIcon size={8} />
      </span>
      미응답
    </span>
  );
}
