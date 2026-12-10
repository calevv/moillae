import type { PrivacyVersion } from "@/types/privacy";
import { privacyV1_0 } from "./v1-0";

// 시행일이 최근인 버전이 맨 앞이에요 (시행 예정 버전도 여기에 넣어요).
// 개정할 때: v1-1.ts 같은 새 파일을 만들고 이 배열 맨 앞에 넣어요. 옛 파일은 그대로 둬요.
// 시행일 7일(중요한 변경은 30일) 전에 배포해 두면, 그동안은 "시행 예정"으로 보이고 시행일에 현재 버전으로 바뀌어요 (13조)
export const PRIVACY_VERSIONS: PrivacyVersion[] = [privacyV1_0];

// 오늘 날짜 "YYYY-MM-DD" (한국 시간 기준). 시행일과 문자열로 비교해요
export function todayInKorea(): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

// 현재 처리방침: 시행일이 지난 버전 중 가장 최근 것
// (시행된 버전이 하나도 없는 경우는 없어야 하지만, 그래도 가장 오래된 버전을 보여 줘요)
export function getCurrentPrivacy(today: string): PrivacyVersion {
  return (
    PRIVACY_VERSIONS.find((v) => v.effectiveDate <= today) ??
    PRIVACY_VERSIONS[PRIVACY_VERSIONS.length - 1]
  );
}

// 시행 예정 버전: 시행일이 아직 안 온 버전, 가까운 날짜부터
export function getUpcomingPrivacy(today: string): PrivacyVersion[] {
  return PRIVACY_VERSIONS.filter((v) => v.effectiveDate > today).reverse();
}

// 이전 버전: 현재 버전보다 오래된 버전, 최근 것부터
export function getPastPrivacy(today: string): PrivacyVersion[] {
  const current = getCurrentPrivacy(today);
  return PRIVACY_VERSIONS.slice(PRIVACY_VERSIONS.indexOf(current) + 1);
}

export function findPrivacyVersion(slug: string) {
  return PRIVACY_VERSIONS.find((v) => v.slug === slug);
}

// "2026-12-03" → "2026. 12. 3."
export function formatPolicyDate(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return `${y}. ${m}. ${d}.`;
}

// 하루 전 날짜 "YYYY-MM-DD"
function dayBefore(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d - 1));
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  return `${date.getUTCFullYear()}-${mm}-${dd}`;
}

// 적용 기간: 시행일 ~ (다음 버전 시행일 하루 전)
// 다음 버전이 없거나 아직 시행 전이면 "~ 현재"
export function getAppliedPeriod(version: PrivacyVersion, today: string) {
  const index = PRIVACY_VERSIONS.indexOf(version);
  const start = formatPolicyDate(version.effectiveDate);
  const newer = index > 0 ? PRIVACY_VERSIONS[index - 1] : undefined;
  if (!newer || newer.effectiveDate > today) return `${start} ~ 현재`;
  return `${start} ~ ${formatPolicyDate(dayBefore(newer.effectiveDate))}`;
}
