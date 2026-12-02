// 개인정보 처리방침 본문을 화면에 그리기 위한 모양

// 목록 한 줄: label이 있으면 앞부분을 굵게 쓰고 ": " 뒤에 text를 붙여요
export type PrivacyListItem = {
  label?: string;
  text?: string;
  sublist?: PrivacyList; // 목록 안의 목록 (예: 4조 탈퇴 시 예외)
};

export type PrivacyList = {
  type: "list";
  ordered?: boolean; // true면 1. 2. 번호 목록
  items: PrivacyListItem[];
};

export type PrivacyParagraph = {
  type: "paragraph";
  label?: string;
  text: string;
};

export type PrivacyTable = {
  type: "table";
  caption: string; // 화면에는 안 보이고 스크린 리더가 읽어요
  head: string[];
  rows: string[][];
  wide?: boolean; // 칸이 많은 표: 표 대신 줄마다 카드로 아래로 쌓아요
};

export type PrivacyBlock = PrivacyParagraph | PrivacyList | PrivacyTable;

export type PrivacySection = {
  id: string; // 목차에서 이동할 때 쓰는 id
  title: string;
  blocks: PrivacyBlock[];
};

export type PrivacyVersion = {
  version: string; // 화면에 보이는 버전 (예: "1.0")
  slug: string; // 주소에 쓰는 이름 (예: "v1-0" → /privacy/v1-0)
  effectiveDate: string; // 시행일 "YYYY-MM-DD"
  intro: string;
  sections: PrivacySection[];
};
