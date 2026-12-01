// 초대 코드가 있으면 초대 주소, 없으면(데모 더미 그룹) 그룹 주소
export function getInviteUrl(groupId: string, inviteCode?: string) {
  return inviteCode
    ? `${window.location.origin}/invite/${inviteCode}`
    : `${window.location.origin}/groups/${groupId}`;
}
