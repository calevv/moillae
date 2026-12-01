import { Link, useParams } from "react-router";
import CandidateCard from "@/components/CandidateCard";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useGroup, useGroupMembers, usePoll } from "@/stores/selectors";
import { useAppStore } from "@/stores/useAppStore";
import type { Poll } from "@/types/poll";
import { countYes } from "@/utils/poll";
import ConfirmedPoll from "@/components/ConfirmedPoll";
import { confirmDialog } from "@/stores/useConfirmStore";
import { toast } from "@/stores/useToastStore";
import { formatDateLong, formatTime } from "@/utils/date";
import PageHeader from "@/components/PageHeader";
import PollTable from "@/components/PollTable";
import PageContainer from "@/components/PageContainer";

function PollPage() {
  const { pollId } = useParams();
  const poll = usePoll(pollId);

  if (!poll) {
    return <p className="p-5 text-plum">투표를 찾을 수 없어요.</p>;
  }

  if (poll.confirmedOptionId) {
    return <ConfirmedPoll poll={poll} />;
  }

  return <PollView poll={poll} />;
}

function PollView({ poll }: { poll: Poll }) {
  const currentUserId = useCurrentUser();
  const setResponse = useAppStore((s) => s.setResponse);
  const confirmPoll = useAppStore((s) => s.confirmPoll);

  async function handleConfirm(optionId: string) {
    const option = poll.options.find((o) => o.id === optionId);
    if (!option) return;

    const ok = await confirmDialog({
      title: `${formatDateLong(option.date)} ${formatTime(option.time)}로 확정할까요?`,
      description: "확정하면 투표가 마감돼요. 나중에 방장이 취소할 수 있어요.",
      confirmLabel: "확정하기",
      cancelLabel: "다시 볼게요",
    });
    if (!ok) return;

    confirmPoll(poll.id, optionId)
      .then(() => toast.success("모임을 확정했어요."))
      .catch(() =>
        toast.error("확정하지 못했어요. 잠시 후 다시 시도해 주세요."),
      );
  }
  const group = useGroup(poll.groupId);
  const pollMembers = useGroupMembers(poll.groupId);

  function handleRespond(optionId: string, value: "yes" | "no") {
    const option = poll.options.find((o) => o.id === optionId);
    const current = option?.responses[currentUserId] ?? "pending";
    const next = current === value ? "pending" : value;
    setResponse(poll.id, optionId, currentUserId, next).catch(() => {
      toast.error("저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
    });
  }

  const options = poll.options;
  const isHost = poll.hostId === currentUserId;
  const maxYes = Math.max(...options.map((o) => countYes(o, pollMembers)));
  const notResponded = pollMembers.filter((m) =>
    options.every((o) => (o.responses[m.id] ?? "pending") === "pending"),
  );

  const recommendedIds = new Set(
    options
      .filter((o) => maxYes > 0 && countYes(o, pollMembers) === maxYes)
      .map((o) => o.id),
  );

  // 하나라도 응답한 멤버 수 (헤더 "6명 중 5명 응답")
  const respondedCount = pollMembers.length - notResponded.length;

  return (
    <PageContainer>
      <PageHeader
        breadcrumb={
          <>
            <Link to="/home" className="hover:underline">
              내 그룹
            </Link>{" "}
            /{" "}
            <Link to={`/groups/${poll.groupId}`} className="hover:underline">
              {group?.name}
            </Link>{" "}
            /
          </>
        }
        title={poll.title}
        meta={`후보 ${options.length}개 · ${pollMembers.length}명 중 ${respondedCount}명 응답`}
        actions={
          isHost && (
            <span className="inline-flex h-7 items-center rounded-full bg-cream px-3 text-[13px] font-bold text-subtext">
              내가 만든 모임
            </span>
          )
        }
      />

      <div className="flex flex-1 flex-col gap-5 px-5 pt-3 pb-10 md:px-8 md:pt-2">
        {/* 모바일 상단. PC에서는 PC 헤더가 대신해요 */}
        <div className="flex items-center justify-between md:hidden">
          <Link
            to={`/groups/${poll.groupId}`}
            aria-label="뒤로 가기"
            className="-ml-2.5 flex size-11 items-center justify-center"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </Link>
          {isHost && (
            <span className="inline-flex h-7 items-center rounded-full bg-cream px-3 text-[13px] font-bold text-subtext">
              내가 만든 모임
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1.5 md:hidden">
          <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">
            {poll.title}
          </h1>
          <p className="text-[15px] text-subtext">
            {group?.name} · 후보 {options.length}개 · 멤버 {pollMembers.length}
            명
          </p>
        </div>

        {notResponded.length > 0 && (
          <div className="flex items-center gap-2.5 rounded-2xl bg-cream px-3.5 py-3 text-sm text-subtext">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 7.5V12l3 2" />
            </svg>
            <span>
              아직 응답하지 않은 멤버가 있어요 ·{" "}
              <b className="text-plum">
                {notResponded.map((m) => m.name).join(", ")}
              </b>
            </span>
          </div>
        )}

        {/* 모바일: 후보 카드 */}
        <div className="flex flex-col gap-3.5 md:hidden">
          {options.map((option) => (
            <CandidateCard
              key={option.id}
              option={option}
              members={pollMembers}
              currentUserId={currentUserId}
              isRecommended={recommendedIds.has(option.id)}
              isHost={isHost}
              onRespond={(value) => handleRespond(option.id, value)}
              onConfirm={() => handleConfirm(option.id)}
            />
          ))}
        </div>

        {/* PC: 표 */}
        <div className="hidden md:block">
          <PollTable
            options={options}
            members={pollMembers}
            currentUserId={currentUserId}
            hostId={poll.hostId}
            recommendedIds={recommendedIds}
            isHost={isHost}
            onRespond={handleRespond}
            onConfirm={(optionId) => void handleConfirm(optionId)}
          />
        </div>

        {!isHost && (
          <p className="text-center text-sm text-faint">
            시간 확정은 모임을 만든 사람만 할 수 있어요.
          </p>
        )}
      </div>
    </PageContainer>
  );
}

export default PollPage;
