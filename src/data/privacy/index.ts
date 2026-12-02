import type { PrivacyVersion } from "@/types/privacy";
import { privacyV1_0 } from "./v1-0";

// 최신 버전이 맨 앞이에요.
// 개정할 때: v1-1.ts 같은 새 파일을 만들고 이 배열 맨 앞에 넣어요. 옛 파일은 그대로 둬요.
export const PRIVACY_VERSIONS: PrivacyVersion[] = [privacyV1_0];

export const CURRENT_PRIVACY = PRIVACY_VERSIONS[0];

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

// 적용 기간: 시행일 ~ (다음 버전 시행일 하루 전), 최신 버전은 "~ 현재"
export function getAppliedPeriod(version: PrivacyVersion) {
  const index = PRIVACY_VERSIONS.indexOf(version);
  const start = formatPolicyDate(version.effectiveDate);
  if (index <= 0) return `${start} ~ 현재`;
  const newer = PRIVACY_VERSIONS[index - 1];
  return `${start} ~ ${formatPolicyDate(dayBefore(newer.effectiveDate))}`;
}
