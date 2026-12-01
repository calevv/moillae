import CopyInviteButton from "@/components/CopyInviteButton";
import type { Group, Member } from "@/types/poll";
import { getInviteUrl } from "@/utils/invite";
import { getAvatarColor } from "@/utils/avatarColor";

type GroupPanelProps = {
  group: Group;
  members: Member[];
};

// 그룹 상세 오른쪽 패널(1280px 이상): 멤버 + 초대 링크
// 데이터는 그룹 화면이 이미 가진 것을 받아서 그려요
export default function GroupPanel({ group, members }: GroupPanelProps) {
  const isAlone = members.length <= 1;

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="group-members-title">
        <div className="flex h-8 items-baseline justify-between">
          <h2
            id="group-members-title"
            className="text-[17px] font-bold tracking-tight"
          >
            멤버
          </h2>
          <span className="text-[13px] text-subtext">{members.length}명</span>
        </div>
        <ul className="border-t border-line pt-1">
          {members.map((m) => (
            <li key={m.id} className="flex h-12 items-center gap-3">
              <span
                aria-hidden="true"
                className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${getAvatarColor(m.id)}`}
              >
                {m.name.slice(0, 1)}
              </span>
              <span className="min-w-0 flex-1 truncate text-[15px] font-medium">
                {m.name}
              </span>
              {m.id === group.ownerId && (
                <span className="inline-flex h-[22px] shrink-0 items-center rounded-full border border-plum px-2 text-xs font-bold">
                  방장
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="group-invite-title"
        className="border-t border-line pt-4"
      >
        <h2 id="group-invite-title" className="text-sm font-bold">
          초대 링크
        </h2>
        {isAlone && (
          <p className="mt-1 text-[13px] text-subtext">
            링크를 보내면 친구가 바로 참여할 수 있어요.
          </p>
        )}
        <div className="mt-2 flex gap-2">
          {/* 주소 칸: 길면 … 으로 잘라요. 복사가 안 되는 환경에서도 직접 선택해서 복사할 수 있어요 */}
          <span className="flex h-11 min-w-0 flex-1 items-center rounded-[10px] border border-line px-3 text-sm text-subtext">
            <span className="truncate">
              {getInviteUrl(group.id, group.inviteCode)}
            </span>
          </span>
          <CopyInviteButton
            groupId={group.id}
            inviteCode={group.inviteCode}
            size="sm"
          />
        </div>
      </section>
    </div>
  );
}
