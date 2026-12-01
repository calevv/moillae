// 이니셜 상자·동그라미 배경 (시안의 연한 색 6가지)
// id로 색을 골라서, 같은 그룹·사람은 어느 화면에서나 같은 색이에요
const AVATAR_COLORS = [
  "bg-[#EFE6DF]",
  "bg-[#FDE9DF]",
  "bg-[#F3E9D2]",
  "bg-[#E6DAD6]",
  "bg-[#DDD3DB]",
  "bg-[#E8DEE3]",
];

export function getAvatarColor(id: string) {
  let sum = 0;
  for (const ch of id) sum += ch.charCodeAt(0);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}
