// 로그인 후 돌아갈 주소(?next=)를 다루는 도우미

// 우리 앱 안의 주소만 허용해요 (열린 리다이렉트 막기)
export function safeNext(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/")) return null; // https://다른사이트 막기
  if (value.startsWith("//") || value.startsWith("/\\")) return null; // //다른사이트 같은 우회 막기
  return value;
}

// withNext("/login", "/invite/abc") → "/login?next=%2Finvite%2Fabc"
export function withNext(path: string, next: string | null): string {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}

// 가입 확인 메일의 redirect_to(전체 주소)에서 앱 안의 경로만 꺼내요
// "https://moillae.vercel.app/invite/abc" → "/invite/abc"
// 다른 사이트 주소, 잘못된 값, 첫 화면("/")이면 null (첫 화면은 Supabase가 허용 목록에 없는 주소 대신 넣는 값이라 무시해요)
export function nextFromRedirectTo(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.origin !== window.location.origin) return null;
    const path = `${url.pathname}${url.search}${url.hash}`;
    return path === "/" ? null : safeNext(path);
  } catch {
    return null;
  }
}
